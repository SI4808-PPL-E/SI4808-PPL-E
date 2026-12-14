<?php

declare(strict_types=1);

namespace App\Modules\Pembayaran\Policies;

use App\Models\User;
use App\Modules\Pembayaran\Models\Invoice;
use App\Modules\Pembayaran\Services\TagihanEscrowService;

class InvoicePolicy
{
    public function __construct(
        protected TagihanEscrowService $tagihanEscrowService
    ) {}

    /**
     * Daftar tagihan milik sendiri (Klien/Freelancer); isi daftar disaring service.
     */
    public function viewAny(User $user): bool
    {
        return $user->isKlien() || $user->isFreelancer();
    }

    /**
     * Admin melihat semua; Klien pemilik dan Freelancer proyek melihat miliknya (UC-28).
     */
    public function view(User $user, Invoice $invoice): bool
    {
        return $user->isAdmin()
            || $this->tagihanEscrowService->adalahKlienPemilik($user, $invoice)
            || $this->tagihanEscrowService->adalahFreelancerProyek($user, $invoice);
    }

    /**
     * Hanya Klien pemilik yang menyetor (UC-29). Status dan batas waktu diperiksa service.
     */
    public function setor(User $user, Invoice $invoice): bool
    {
        return $this->tagihanEscrowService->adalahKlienPemilik($user, $invoice);
    }

    /**
     * Hanya Klien pemilik yang membatalkan tagihan (UC-28). Penolakan karena status
     * (3a sudah disetor) diberikan service sebagai pesan validasi, bukan 403.
     */
    public function batalkan(User $user, Invoice $invoice): bool
    {
        return $this->tagihanEscrowService->adalahKlienPemilik($user, $invoice);
    }

    /**
     * Revisi M6-03: Admin mengarsipkan tagihan mana pun, Klien hanya miliknya.
     * Penolakan karena status/mutasi/laporan kendala diberikan service sebagai pesan validasi.
     */
    public function arsipkan(User $user, Invoice $invoice): bool
    {
        return $user->isAdmin() || $this->tagihanEscrowService->adalahKlienPemilik($user, $invoice);
    }

    /**
     * Revisi M6-03: hanya Admin yang memulihkan tagihan diarsipkan.
     */
    public function pulihkan(User $user, Invoice $invoice): bool
    {
        return $user->isAdmin();
    }

    /**
     * Pemantauan escrow seluruh sistem (Admin).
     */
    public function pantau(User $user): bool
    {
        return $user->isAdmin();
    }
}
