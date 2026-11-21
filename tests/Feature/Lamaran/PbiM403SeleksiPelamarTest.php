<?php

declare(strict_types=1);

namespace Tests\Feature\Lamaran;

use App\Models\User;
use App\Modules\Lamaran\Enums\StatusLamaran;
use App\Modules\Lamaran\Models\CatatanPelamar;
use App\Modules\Lamaran\Models\Lamaran;
use App\Modules\Lamaran\Policies\CatatanPelamarPolicy;
use App\Modules\Lamaran\Policies\LamaranPolicy;
use App\Modules\Profil\Models\FreelancerProfile;
use App\Modules\Shared\Enums\Role;
use Carbon\Carbon;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class PbiM403SeleksiPelamarTest extends TestCase
{
    use RefreshDatabase;

    private User $klienUser;

    private int $klienProfileId;

    private User $klienLainUser;

    private int $klienLainProfileId;

    private User $freelancerUser;

    private FreelancerProfile $freelancerProfile;

    private User $adminUser;

    private int $kategoriId;

    private int $lowonganId;

    protected function setUp(): void
    {
        parent::setUp();
        $this->withoutVite();

        $this->klienUser = User::factory()->create(['role' => Role::KLIEN]);
        $this->klienProfileId = $this->createKlienProfile($this->klienUser, 'Pemilik');
        $this->klienLainUser = User::factory()->create(['role' => Role::KLIEN]);
        $this->klienLainProfileId = $this->createKlienProfile($this->klienLainUser, 'Klien Lain');
        $this->freelancerUser = User::factory()->create(['role' => Role::FREELANCER]);
        $this->freelancerProfile = FreelancerProfile::create([
            'user_id' => $this->freelancerUser->getKey(),
            'bio' => 'Bio publik Freelancer',
            'status_verifikasi' => 'Terverifikasi',
            'jalur_verifikasi' => 'Portfolio',
            'total_bulan_pengalaman' => 24,
        ]);
        $this->adminUser = User::factory()->create(['role' => Role::ADMIN]);
        $this->kategoriId = DB::table('kategori_keahlian')->insertGetId([
            'nama' => 'Kategori Pengujian M4-03',
            'aktif' => true,
            'created_at' => now(),
            'updated_at' => now(),
        ]);
        $this->lowonganId = $this->createLowongan($this->klienProfileId);
    }

    public function test_client_can_choose_owned_lowongan_and_see_real_applicant_counts(): void
    {
        $draftLowonganId = $this->createLowongan($this->klienProfileId, 'draf');
        $this->createLamaran($this->lowonganId);
        $this->createLowongan($this->klienLainProfileId);

        $this->actingAs($this->klienUser)
            ->get(route('lamaran.pelamar.lowongan'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('lamaran/pelamar/lowongan-index', false)
                ->has('lowongans', 2)
                ->where('lowongans.0.id', $draftLowonganId)
                ->where('lowongans.0.jumlah_pelamar', 0)
                ->where('lowongans.1.id', $this->lowonganId)
                ->where('lowongans.1.jumlah_pelamar', 1));
    }

    public function test_only_klien_with_profile_can_access_owned_lowongan_pelamar_index(): void
    {
        $url = route('lamaran.pelamar.lowongan');
        $this->get($url)->assertRedirect(route('login'));

        foreach ([$this->freelancerUser, $this->adminUser] as $user) {
            $this->actingAs($user)->get($url)->assertForbidden();
        }

        $klienWithoutProfile = User::factory()->create(['role' => Role::KLIEN]);
        $this->actingAs($klienWithoutProfile)->get($url)->assertForbidden();
    }

    public function test_owner_can_list_and_view_applicants_with_safe_profile_data(): void
    {
        $lamaran = $this->createLamaran($this->lowonganId);
        CatatanPelamar::create([
            'lamaran_id' => $lamaran->getKey(),
            'klien_profile_id' => $this->klienProfileId,
            'isi' => 'Catatan privat hanya untuk pemilik.',
        ]);

        $this->actingAs($this->klienUser)
            ->get($this->listUrl())
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('lamaran/pelamar/index', false)
                ->where('lowongan.id', $this->lowonganId)
                ->where('lamarans.total', 1)
                ->where('lamarans.data.0.id', $lamaran->getKey())
                ->where('statistik.total', 1)
                ->where('statistik.Dikirim', 1)
                ->where('statistik.Accepted', 0)
                ->where('lamarans.data.0.freelancer.name', $this->freelancerUser->name)
                ->where('lamarans.data.0.freelancer.bio', 'Bio publik Freelancer')
                ->where('lamarans.data.0.freelancer.total_bulan_pengalaman', 24)
                ->missing('lamarans.data.0.freelancer.email')
                ->missing('lamarans.data.0.freelancer.foto_path')
                ->missing('lamarans.data.0.freelancer.status_verifikasi')
                ->missing('lamarans.data.0.freelancer.jalur_verifikasi')
                ->where('selectedPelamar.lamaran.id', $lamaran->getKey())
                ->where('selectedPelamar.freelancer.name', $this->freelancerUser->name)
                ->where('selectedPelamar.catatanPelamar.0.isi', 'Catatan privat hanya untuk pemilik.')
                ->missing('selectedPelamar.freelancer.email'));

        $this->actingAs($this->klienUser)
            ->get($this->detailUrl($lamaran))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('lamaran/pelamar/show', false)
                ->where('selectedPelamar.lamaran.id', $lamaran->getKey())
                ->where('selectedPelamar.freelancer.name', $this->freelancerUser->name)
                ->where('selectedPelamar.freelancer.bio', 'Bio publik Freelancer')
                ->missing('selectedPelamar.freelancer.email')
                ->missing('selectedPelamar.freelancer.foto_path'));
    }

    public function test_owner_can_filter_applicants_by_valid_status(): void
    {
        $this->createLamaran($this->lowonganId, StatusLamaran::DIKIRIM);
        $accepted = $this->createLamaran($this->lowonganId, StatusLamaran::ACCEPTED);

        $this->actingAs($this->klienUser)
            ->get($this->listUrl(['status' => StatusLamaran::ACCEPTED->value]))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('lamaran/pelamar/index', false)
                ->where('status', StatusLamaran::ACCEPTED->value)
                ->where('lamarans.total', 1)
                ->where('lamarans.data.0.id', $accepted->getKey()));

        $this->actingAs($this->klienUser)
            ->get($this->listUrl(['status' => 'invalid']))
            ->assertSessionHasErrors(['status']);
    }

    public function test_owner_can_review_applicants_for_any_non_deleted_lowongan_status(): void
    {
        foreach (['draf', 'aktif', 'ditutup', 'dibatalkan'] as $status) {
            $lowonganId = $this->createLowongan($this->klienProfileId, $status);
            $this->createLamaran($lowonganId);

            $this->actingAs($this->klienUser)
                ->get($this->listUrl(['lowonganId' => $lowonganId]))
                ->assertOk();
        }
    }

    public function test_owner_can_change_status_and_audit_old_and_new_values(): void
    {
        $lamaran = $this->createLamaran($this->lowonganId);
        Carbon::setTestNow('2026-11-04 10:00:00');

        try {
            $this->actingAs($this->klienUser)
                ->patch($this->statusUrl($lamaran), ['status' => StatusLamaran::UNDER_REVIEW->value])
                ->assertRedirect($this->detailUrl($lamaran));

            $updated = $lamaran->fresh();
            $this->assertSame(StatusLamaran::UNDER_REVIEW, $updated->status);
            $this->assertEquals(Carbon::getTestNow(), $updated->waktu_tinjau);

            Carbon::setTestNow('2026-11-04 11:00:00');
            $this->actingAs($this->klienUser)
                ->patch($this->statusUrl($lamaran), ['status' => StatusLamaran::ACCEPTED->value])
                ->assertRedirect($this->detailUrl($lamaran));

            $this->assertEquals('2026-11-04 10:00:00', $lamaran->fresh()->waktu_tinjau->toDateTimeString());
        } finally {
            Carbon::setTestNow();
        }

        $log = DB::table('log_aktivitas')->where('aksi', 'UBAH_STATUS_LAMARAN')->first();
        $this->assertNotNull($log);
        $this->assertSame(
            ['status' => StatusLamaran::DIKIRIM->value],
            json_decode($log->data_lama, true, flags: JSON_THROW_ON_ERROR)
        );
        $this->assertSame(
            ['status' => StatusLamaran::UNDER_REVIEW->value],
            json_decode($log->data_baru, true, flags: JSON_THROW_ON_ERROR)
        );
    }

    public function test_owner_can_decide_directly_and_final_statuses_cannot_be_changed_again(): void
    {
        foreach ([StatusLamaran::ACCEPTED, StatusLamaran::REJECTED] as $status) {
            $lamaran = $this->createLamaran($this->lowonganId);

            $this->actingAs($this->klienUser)
                ->patch($this->statusUrl($lamaran), ['status' => $status->value])
                ->assertRedirect($this->detailUrl($lamaran));

            $this->assertSame($status, $lamaran->fresh()->status);
            $this->assertNotNull($lamaran->fresh()->waktu_tinjau);

            $this->actingAs($this->klienUser)
                ->from($this->detailUrl($lamaran))
                ->patch($this->statusUrl($lamaran), ['status' => StatusLamaran::UNDER_REVIEW->value])
                ->assertSessionHasErrors(['status']);
        }
    }

    public function test_invalid_and_forbidden_status_transitions_are_rejected(): void
    {
        foreach ([
            [StatusLamaran::DIKIRIM, 'invalid'],
            [StatusLamaran::DITARIK, StatusLamaran::UNDER_REVIEW->value],
            [StatusLamaran::DITUTUP, StatusLamaran::REJECTED->value],
        ] as [$currentStatus, $newStatus]) {
            $lamaran = $this->createLamaran($this->lowonganId, $currentStatus);

            $this->actingAs($this->klienUser)
                ->from($this->detailUrl($lamaran))
                ->patch($this->statusUrl($lamaran), ['status' => $newStatus])
                ->assertSessionHasErrors(['status']);

            $this->assertSame($currentStatus, $lamaran->fresh()->status);
        }
    }

    public function test_owner_can_create_update_and_physically_delete_multiple_private_notes(): void
    {
        $lamaran = $this->createLamaran($this->lowonganId);
        $privateText = 'PRIVATE-NOTE-KE18-ALPHA';

        $this->actingAs($this->klienUser)
            ->post($this->notesUrl($lamaran), ['isi' => $privateText])
            ->assertRedirect($this->detailUrl($lamaran));

        $firstNote = CatatanPelamar::query()->sole();
        $this->assertSame(StatusLamaran::DIKIRIM, $lamaran->fresh()->status);
        $this->assertNull($firstNote->waktu_ubah);

        $this->actingAs($this->klienUser)
            ->post($this->notesUrl($lamaran), ['isi' => 'Catatan kedua'])
            ->assertRedirect($this->detailUrl($lamaran));
        $this->assertDatabaseCount('catatan_pelamar', 2);

        $response = $this->actingAs($this->klienUser)
            ->get($this->detailUrl($lamaran))
            ->assertInertia(fn (Assert $page) => $page
                ->component('lamaran/pelamar/show', false)
                ->has('selectedPelamar.catatanPelamar', 2));
        $response->assertSee('Catatan kedua')->assertSee($privateText);

        Carbon::setTestNow('2026-11-04 12:00:00');
        try {
            $this->actingAs($this->klienUser)
                ->put($this->noteUrl($lamaran, $firstNote), ['isi' => 'PRIVATE-NOTE-KE18-BETA'])
                ->assertRedirect($this->detailUrl($lamaran));
        } finally {
            Carbon::setTestNow();
        }

        $this->assertSame('PRIVATE-NOTE-KE18-BETA', $firstNote->fresh()->isi);
        $this->assertNotNull($firstNote->fresh()->waktu_ubah);
        $this->assertSame(StatusLamaran::DIKIRIM, $lamaran->fresh()->status);

        $this->actingAs($this->klienUser)
            ->delete($this->noteUrl($lamaran, $firstNote, 'destroy'))
            ->assertRedirect($this->detailUrl($lamaran));

        $this->assertDatabaseMissing('catatan_pelamar', ['id' => $firstNote->getKey()]);
        $this->assertSame(StatusLamaran::DIKIRIM, $lamaran->fresh()->status);
    }

    public function test_empty_notes_are_rejected_with_a_field_error(): void
    {
        $lamaran = $this->createLamaran($this->lowonganId);

        $this->actingAs($this->klienUser)
            ->from($this->detailUrl($lamaran))
            ->post($this->notesUrl($lamaran), ['isi' => ''])
            ->assertSessionHasErrors(['isi']);

        $note = CatatanPelamar::create([
            'lamaran_id' => $lamaran->getKey(),
            'klien_profile_id' => $this->klienProfileId,
            'isi' => 'Catatan sebelum validasi ubah',
        ]);

        $this->actingAs($this->klienUser)
            ->from($this->detailUrl($lamaran))
            ->put($this->noteUrl($lamaran, $note), ['isi' => ''])
            ->assertSessionHasErrors(['isi']);

        $this->assertSame('Catatan sebelum validasi ubah', $note->fresh()->isi);
    }

    public function test_note_text_never_enters_audit_logs_or_freelancer_responses(): void
    {
        $lamaran = $this->createLamaran($this->lowonganId);
        $privateText = 'UNIQUE-PRIVATE-KE18-MUST-NOT-LEAK-49302';

        $this->actingAs($this->klienUser)
            ->post($this->notesUrl($lamaran), ['isi' => $privateText])
            ->assertRedirect();

        $this->actingAs($this->klienUser)
            ->put($this->noteUrl($lamaran, CatatanPelamar::query()->sole()), ['isi' => $privateText.'-EDIT'])
            ->assertRedirect();
        $this->actingAs($this->klienUser)
            ->delete($this->noteUrl($lamaran, CatatanPelamar::query()->sole(), 'destroy'))
            ->assertRedirect();

        $this->assertDatabaseCount('log_aktivitas', 3);
        $logPayloads = json_encode(
            DB::table('log_aktivitas')->get(['aksi', 'entitas_id', 'data_lama', 'data_baru']),
            JSON_THROW_ON_ERROR
        );
        $this->assertStringNotContainsString($privateText, $logPayloads);

        $this->actingAs($this->freelancerUser)
            ->get(route('lamaran.index'))
            ->assertOk()
            ->assertDontSee($privateText)
            ->assertDontSee($privateText.'-EDIT');

        $this->actingAs($this->freelancerUser)
            ->get(route('lamaran.create', ['lowongan_id' => $this->lowonganId]))
            ->assertOk()
            ->assertDontSee($privateText)
            ->assertDontSee($privateText.'-EDIT');
    }

    public function test_only_owner_can_access_lowongan_and_lamaran_and_catatan_routes(): void
    {
        $lamaran = $this->createLamaran($this->lowonganId);
        $catatan = CatatanPelamar::create([
            'lamaran_id' => $lamaran->getKey(),
            'klien_profile_id' => $this->klienProfileId,
            'isi' => 'Hanya untuk pemilik lowongan.',
        ]);
        $otherLowonganId = $this->createLowongan($this->klienLainProfileId);
        $otherLamaran = $this->createLamaran($otherLowonganId);

        foreach ([$this->freelancerUser, $this->klienLainUser, $this->adminUser] as $user) {
            $this->actingAs($user)->get($this->listUrl())->assertForbidden();
            $this->actingAs($user)->get($this->detailUrl($lamaran))->assertForbidden();
            $this->actingAs($user)->patch($this->statusUrl($lamaran), [
                'status' => StatusLamaran::UNDER_REVIEW->value,
            ])->assertForbidden();
            $this->actingAs($user)->post($this->notesUrl($lamaran), ['isi' => 'Tidak berhak'])
                ->assertForbidden();
            $this->actingAs($user)->put($this->noteUrl($lamaran, $catatan), ['isi' => 'Tidak berhak'])
                ->assertForbidden();
            $this->actingAs($user)->delete($this->noteUrl($lamaran, $catatan, 'destroy'))->assertForbidden();
        }

        $this->actingAs($this->klienUser)
            ->get($this->listUrl(['lowonganId' => $otherLowonganId]))
            ->assertForbidden();
        $this->actingAs($this->klienUser)
            ->get($this->detailUrl($otherLamaran, $this->lowonganId))
            ->assertForbidden();
        $this->actingAs($this->klienUser)
            ->put($this->noteUrl($lamaran, $catatan, 'update', $otherLamaran), ['isi' => 'Tidak berhak'])
            ->assertForbidden();

        $this->deleteLowongan($this->lowonganId);
        $this->actingAs($this->klienUser)->get($this->listUrl())->assertForbidden();
    }

    public function test_guest_is_redirected_to_login_for_all_client_routes(): void
    {
        $lamaran = $this->createLamaran($this->lowonganId);
        $catatan = CatatanPelamar::create([
            'lamaran_id' => $lamaran->getKey(),
            'klien_profile_id' => $this->klienProfileId,
            'isi' => 'Catatan privat.',
        ]);

        $this->get($this->listUrl())->assertRedirect(route('login'));
        $this->get($this->detailUrl($lamaran))->assertRedirect(route('login'));
        $this->patch($this->statusUrl($lamaran), ['status' => StatusLamaran::ACCEPTED->value])
            ->assertRedirect(route('login'));
        $this->post($this->notesUrl($lamaran), ['isi' => 'Tamu'])->assertRedirect(route('login'));
        $this->put($this->noteUrl($lamaran, $catatan), ['isi' => 'Tamu'])->assertRedirect(route('login'));
        $this->delete($this->noteUrl($lamaran, $catatan, 'destroy'))->assertRedirect(route('login'));
    }

    public function test_policy_is_auto_discovered_for_lamaran_and_catatan_models(): void
    {
        $this->assertInstanceOf(LamaranPolicy::class, Gate::getPolicyFor(Lamaran::class));
        $this->assertInstanceOf(CatatanPelamarPolicy::class, Gate::getPolicyFor(CatatanPelamar::class));
        $this->assertFalse(method_exists(Lamaran::class, 'catatanPelamar'));
    }

    public function test_status_update_and_withdrawal_are_safe_in_both_serialized_lock_orders(): void
    {
        $statusFirst = $this->createLamaran($this->lowonganId);
        $this->actingAs($this->klienUser)
            ->patch($this->statusUrl($statusFirst), ['status' => StatusLamaran::UNDER_REVIEW->value])
            ->assertRedirect();
        $this->actingAs($this->freelancerUser)
            ->from(route('lamaran.index'))
            ->post(route('lamaran.tarik', $statusFirst))
            ->assertSessionHasErrors(['status']);
        $this->assertSame(StatusLamaran::UNDER_REVIEW, $statusFirst->fresh()->status);

        $withdrawFirst = $this->createLamaran($this->createLowongan($this->klienProfileId));
        $this->actingAs($this->freelancerUser)
            ->post(route('lamaran.tarik', $withdrawFirst))
            ->assertRedirect();
        $this->actingAs($this->klienUser)
            ->from($this->detailUrl($withdrawFirst))
            ->patch($this->statusUrl($withdrawFirst), ['status' => StatusLamaran::ACCEPTED->value])
            ->assertSessionHasErrors(['status']);
        $this->assertSame(StatusLamaran::DITARIK, $withdrawFirst->fresh()->status);
    }

    public function test_listing_query_count_does_not_grow_from_three_to_ten_applicants(): void
    {
        for ($i = 0; $i < 3; $i++) {
            $this->createLamaran($this->lowonganId);
        }

        $queryCounts = [0, 0];
        $phase = 0;
        DB::listen(function ($query) use (&$queryCounts, &$phase): void {
            $sql = strtolower(ltrim($query->sql));
            if (
                $phase >= 0
                && str_starts_with($sql, 'select')
                && (
                    str_contains($sql, 'lamaran')
                    || str_contains($sql, 'freelancer_profiles')
                    || str_contains($sql, 'tingkat_pengalaman')
                    || str_contains($sql, 'users')
                )
            ) {
                $queryCounts[$phase]++;
            }
        });
        Model::preventLazyLoading(true);

        try {
            $this->actingAs($this->klienUser)->get($this->listUrl())->assertOk();

            $phase = -1;
            for ($i = 0; $i < 7; $i++) {
                $this->createLamaran($this->lowonganId);
            }

            $phase = 1;
            $this->actingAs($this->klienUser)->get($this->listUrl())->assertOk();
        } finally {
            Model::preventLazyLoading(false);
        }

        $this->assertSame($queryCounts[0], $queryCounts[1]);
    }

    private function createKlienProfile(User $user, string $organization): int
    {
        return DB::table('klien_profiles')->insertGetId([
            'user_id' => $user->getKey(),
            'nama_organisasi' => $organization,
            'jenis' => 'UMKM',
            'alamat' => 'Alamat Pengujian',
            'created_at' => now(),
            'updated_at' => now(),
        ]);
    }

    private function createLowongan(int $klienProfileId, string $status = 'aktif'): int
    {
        return DB::table('lowongan')->insertGetId([
            'klien_profile_id' => $klienProfileId,
            'kategori_id' => $this->kategoriId,
            'mode' => 'Freelance',
            'judul' => 'Lowongan Pengujian',
            'deskripsi' => 'Lowongan untuk pengujian seleksi pelamar.',
            'anggaran_min' => '100000.00',
            'anggaran_maks' => '500000.00',
            'tenggat' => now()->addMonth()->toDateString(),
            'status' => $status,
            'waktu_terbit' => $status === 'aktif' ? now() : null,
            'created_at' => now(),
            'updated_at' => now(),
            'deleted_at' => null,
        ]);
    }

    private function deleteLowongan(int $lowonganId): void
    {
        DB::table('lowongan')->where('id', $lowonganId)->update(['deleted_at' => now()]);
    }

    private function createLamaran(
        int $lowonganId,
        StatusLamaran $status = StatusLamaran::DIKIRIM
    ): Lamaran {
        $profile = Lamaran::query()
            ->where('lowongan_id', $lowonganId)
            ->where('freelancer_profile_id', $this->freelancerProfile->getKey())
            ->exists()
            ? $this->createAdditionalFreelancer()
            : $this->freelancerProfile;

        return Lamaran::create([
            'lowongan_id' => $lowonganId,
            'freelancer_profile_id' => $profile->getKey(),
            'proposal' => 'Proposal pengujian seleksi pelamar.',
            'penawaran_harga' => '250000.00',
            'estimasi_hari' => 7,
            'status' => $status,
        ]);
    }

    /**
     * @param  array<string, int|string>  $query
     */
    private function listUrl(array $query = []): string
    {
        $lowonganId = $query['lowonganId'] ?? $this->lowonganId;
        unset($query['lowonganId']);

        return route('lamaran.pelamar.index', ['lowonganId' => $lowonganId] + $query);
    }

    private function detailUrl(Lamaran $lamaran, ?int $lowonganId = null): string
    {
        return route('lamaran.pelamar.show', [
            'lowonganId' => $lowonganId ?? (int) $lamaran->lowongan_id,
            'lamaran' => $lamaran->getKey(),
        ]);
    }

    private function statusUrl(Lamaran $lamaran): string
    {
        return route('lamaran.pelamar.status', [
            'lowonganId' => (int) $lamaran->lowongan_id,
            'lamaran' => $lamaran->getKey(),
        ]);
    }

    private function notesUrl(Lamaran $lamaran): string
    {
        return route('lamaran.pelamar.catatan.store', [
            'lowonganId' => (int) $lamaran->lowongan_id,
            'lamaran' => $lamaran->getKey(),
        ]);
    }

    private function noteUrl(
        Lamaran $lamaran,
        CatatanPelamar $catatan,
        string $action = 'update',
        ?Lamaran $routeLamaran = null
    ): string {
        $routeLamaran ??= $lamaran;

        return route('lamaran.pelamar.catatan.'.$action, [
            'lowonganId' => (int) $routeLamaran->lowongan_id,
            'lamaran' => $routeLamaran->getKey(),
            'catatan' => $catatan->getKey(),
        ]);
    }

    private function createAdditionalFreelancer(): FreelancerProfile
    {
        $user = User::factory()->create(['role' => Role::FREELANCER]);

        return FreelancerProfile::create([
            'user_id' => $user->getKey(),
            'bio' => 'Bio Freelancer tambahan',
            'status_verifikasi' => 'Terverifikasi',
            'jalur_verifikasi' => 'Portfolio',
            'total_bulan_pengalaman' => 12,
        ]);
    }
}
