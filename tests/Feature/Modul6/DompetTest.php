<?php

declare(strict_types=1);

namespace Tests\Feature\Modul6;

use App\Models\User;
use App\Modules\Pembayaran\Enums\TipeMutasi;
use App\Modules\Pembayaran\Models\Dompet;
use App\Modules\Pembayaran\Models\MutasiDompet;
use App\Modules\Pembayaran\Services\DompetService;
use App\Modules\Profil\Models\FreelancerProfile;
use App\Modules\Profil\Models\KlienProfile;
use App\Modules\Shared\Enums\Role;
use App\Modules\Shared\Models\LogAktivitas;
use Illuminate\Auth\Access\AuthorizationException;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Schema;
use Illuminate\Validation\ValidationException;
use Inertia\Testing\AssertableInertia as Assert;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

/**
 * PBI-M6-04 (KE-27) — Dompet virtual Freelancer dan pemantauan Admin (UC-30).
 */
class DompetTest extends TestCase
{
    use RefreshDatabase;

    private function buatFreelancer(): User
    {
        $user = User::factory()->create(['role' => Role::FREELANCER]);
        FreelancerProfile::create(['user_id' => $user->id, 'total_bulan_pengalaman' => 6]);

        return $user;
    }

    private function dompetBersaldo(User $freelancer, string $saldo = '1000000.00'): Dompet
    {
        return Dompet::factory()->bersaldo($saldo)->create([
            'freelancer_profile_id' => $freelancer->freelancerProfile->id,
        ]);
    }

    /**
     * @param  array<string, mixed>  $ubah
     * @return array<string, mixed>
     */
    private function dataTarik(array $ubah = []): array
    {
        return array_merge([
            'nominal' => '250000',
            'rekening_tujuan' => '1234 5678 9012',
            'konfirmasi' => true,
        ], $ubah);
    }

    // ---------------------------------------------------------------------
    // Halaman dompet Freelancer
    // ---------------------------------------------------------------------

    public function test_freelancer_melihat_saldo_ringkasan_dan_riwayat_mutasi(): void
    {
        $freelancer = $this->buatFreelancer();
        $dompet = $this->dompetBersaldo($freelancer, '700000.00');
        MutasiDompet::factory()->kredit()->create([
            'dompet_id' => $dompet->id, 'nominal' => '1000000.00', 'saldo_sesudah' => '1000000.00',
        ]);
        MutasiDompet::factory()->debit()->create([
            'dompet_id' => $dompet->id, 'nominal' => '300000.00', 'saldo_sesudah' => '700000.00',
        ]);

        $this->actingAs($freelancer)
            ->get(route('dompet.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('dompet/index')
                ->where('ringkasan.saldo', '700000.00')
                ->where('ringkasan.total_masuk', '1000000.00')
                ->where('ringkasan.total_keluar', '300000.00')
                ->has('mutasi.data', 2)
                ->where('mutasi.data.0.tipe', 'debit')
                ->where('mutasi.data.0.saldo_sesudah', '700000.00'));
    }

    public function test_halaman_dompet_hanya_menampilkan_mutasi_milik_sendiri(): void
    {
        $freelancer = $this->buatFreelancer();
        $this->dompetBersaldo($freelancer);
        MutasiDompet::factory()->create(['dompet_id' => $this->dompetBersaldo($this->buatFreelancer())->id]);

        $this->actingAs($freelancer)
            ->get(route('dompet.index'))
            ->assertInertia(fn (Assert $page) => $page->has('mutasi.data', 0));
    }

    public function test_dompet_dibuat_lazy_saldo_nol_dan_tidak_ganda_saat_dibuka_ulang(): void
    {
        $freelancer = $this->buatFreelancer();
        $this->assertSame(0, Dompet::query()->count());

        $this->actingAs($freelancer)->get(route('dompet.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('ringkasan.saldo', '0.00')
                ->has('mutasi.data', 0));
        $this->actingAs($freelancer)->get(route('dompet.index'))->assertOk();

        $this->assertSame(1, Dompet::query()->where('freelancer_profile_id', $freelancer->freelancerProfile->id)->count());
    }

    // ---------------------------------------------------------------------
    // Tarik saldo — alur normal
    // ---------------------------------------------------------------------

    public function test_tarik_saldo_mengurangi_saldo_dan_mencatat_mutasi_debit(): void
    {
        $freelancer = $this->buatFreelancer();
        $dompet = $this->dompetBersaldo($freelancer);

        $this->actingAs($freelancer)
            ->post(route('dompet.tarik'), $this->dataTarik(['nominal' => '250000.50']))
            ->assertRedirect(route('dompet.index'))
            ->assertSessionHas('success');

        $this->assertSame('749999.50', $dompet->fresh()->saldo);
        $mutasi = MutasiDompet::query()->sole();
        $this->assertSame(TipeMutasi::DEBIT, $mutasi->tipe);
        $this->assertSame('250000.50', $mutasi->nominal);
        $this->assertSame('749999.50', $mutasi->saldo_sesudah);
        $this->assertNull($mutasi->invoice_id);
        $this->assertSame('Tarik saldo (simulasi) ke rekening ****9012', $mutasi->keterangan);
    }

    public function test_tarik_saldo_mencatat_audit_tanpa_nomor_rekening_lengkap(): void
    {
        $freelancer = $this->buatFreelancer();
        $this->dompetBersaldo($freelancer);

        $this->actingAs($freelancer)->post(route('dompet.tarik'), $this->dataTarik());

        $log = LogAktivitas::query()->where('aksi', 'TARIK_SALDO')->sole();
        $this->assertSame($freelancer->id, $log->user_id);
        $this->assertSame('1000000.00', $log->data_lama['saldo']);
        $this->assertSame('750000.00', $log->data_baru['saldo']);
        $this->assertStringNotContainsString('123456789012', json_encode($log->data_baru));
        $this->assertStringNotContainsString('1234 5678', MutasiDompet::query()->sole()->keterangan);
    }

    /**
     * Isi audit diambil dari event model karena jsonb PostgreSQL tidak mempertahankan urutan kunci.
     */
    public function test_data_audit_dompet_lengkap_dengan_kunci_urutan_dan_format_tetap(): void
    {
        $audit = [];
        LogAktivitas::created(function (LogAktivitas $log) use (&$audit): void {
            $audit[] = [$log->aksi, $log->user_id, $log->data_lama, $log->data_baru];
        });
        $freelancer = $this->buatFreelancer();
        $this->dompetBersaldo($freelancer, '1000.10');
        $service = app(DompetService::class);

        $kredit = $service->kredit($freelancer->freelancerProfile->id, '250.5', 'Kredit uji');
        $debit = $service->tarikSaldo($freelancer, '0.75', '1234 5678 9012');

        $this->assertSame([
            ['KREDIT_DOMPET', null, ['saldo' => '1000.10'], [
                'saldo' => '1250.60',
                'mutasi_id' => $kredit->id,
                'tipe' => TipeMutasi::KREDIT->value,
                'nominal' => '250.50',
                'invoice_id' => null,
            ]],
            ['TARIK_SALDO', $freelancer->id, ['saldo' => '1250.60'], [
                'saldo' => '1249.85',
                'mutasi_id' => $debit->id,
                'tipe' => TipeMutasi::DEBIT->value,
                'nominal' => '0.75',
                'invoice_id' => null,
            ]],
        ], $audit);
    }

    public function test_tarik_seluruh_saldo_menyisakan_nol(): void
    {
        $freelancer = $this->buatFreelancer();
        $dompet = $this->dompetBersaldo($freelancer, '125000.75');

        $this->actingAs($freelancer)
            ->post(route('dompet.tarik'), $this->dataTarik(['nominal' => '125000.75']))
            ->assertSessionHasNoErrors();

        $this->assertSame('0.00', $dompet->fresh()->saldo);
    }

    public function test_dua_penarikan_berurutan_mencatat_saldo_sesudah_yang_akurat(): void
    {
        $freelancer = $this->buatFreelancer();
        $this->dompetBersaldo($freelancer);

        $this->actingAs($freelancer)->post(route('dompet.tarik'), $this->dataTarik(['nominal' => '100000']));
        $this->actingAs($freelancer)->post(route('dompet.tarik'), $this->dataTarik(['nominal' => '200000']));

        $this->assertSame(['900000.00', '700000.00'], MutasiDompet::query()->orderBy('id')->pluck('saldo_sesudah')->all());
    }

    // ---------------------------------------------------------------------
    // Tarik saldo — alur gagal
    // ---------------------------------------------------------------------

    public function test_tolak_penarikan_melebihi_saldo_dan_saldo_tidak_berubah(): void
    {
        $freelancer = $this->buatFreelancer();
        $dompet = $this->dompetBersaldo($freelancer, '100000.00');

        $this->actingAs($freelancer)
            ->post(route('dompet.tarik'), $this->dataTarik(['nominal' => '100000.01']))
            ->assertSessionHasErrors(['nominal' => 'Nominal penarikan melebihi saldo dompet (Rp 100.000,00).']);

        $this->assertSame('100000.00', $dompet->fresh()->saldo);
        $this->assertSame(0, MutasiDompet::query()->count());
        $this->assertSame(0, LogAktivitas::query()->where('aksi', 'TARIK_SALDO')->count());
    }

    public function test_tolak_penarikan_saat_saldo_nol(): void
    {
        $freelancer = $this->buatFreelancer();

        $this->actingAs($freelancer)
            ->post(route('dompet.tarik'), $this->dataTarik(['nominal' => '1']))
            ->assertSessionHasErrors('nominal');

        $this->assertSame(0, MutasiDompet::query()->count());
    }

    /**
     * @return array<string, array{0: mixed, 1: string}>
     */
    public static function nominalTidakValid(): array
    {
        return [
            'kosong' => ['', 'Nominal penarikan wajib diisi.'],
            'nol' => ['0', 'Nominal penarikan harus lebih dari nol.'],
            'negatif' => ['-5000', 'Nominal penarikan harus lebih dari nol.'],
            'tiga desimal' => ['1000.123', 'Nominal penarikan maksimal memiliki 2 angka desimal.'],
            'bukan angka' => ['seratus ribu', 'Nominal penarikan harus berupa angka.'],
        ];
    }

    #[DataProvider('nominalTidakValid')]
    public function test_tolak_nominal_tidak_valid(mixed $nominal, string $pesan): void
    {
        $freelancer = $this->buatFreelancer();
        $dompet = $this->dompetBersaldo($freelancer);

        $this->actingAs($freelancer)
            ->post(route('dompet.tarik'), $this->dataTarik(['nominal' => $nominal]))
            ->assertSessionHasErrors(['nominal' => $pesan]);

        $this->assertSame('1000000.00', $dompet->fresh()->saldo);
    }

    /**
     * @return array<string, array{0: string, 1: string}>
     */
    public static function rekeningTidakValid(): array
    {
        return [
            'kosong' => ['', 'Rekening tujuan wajib diisi.'],
            'huruf' => ['BCA-abcd', 'Rekening tujuan hanya boleh berisi angka, spasi, atau tanda hubung, minimal 4 digit.'],
            'kurang dari 4 digit' => ['123', 'Rekening tujuan hanya boleh berisi angka, spasi, atau tanda hubung, minimal 4 digit.'],
            'terlalu panjang' => [str_repeat('1', 31), 'Rekening tujuan maksimal 30 karakter.'],
        ];
    }

    #[DataProvider('rekeningTidakValid')]
    public function test_tolak_rekening_tujuan_tidak_valid(string $rekening, string $pesan): void
    {
        $freelancer = $this->buatFreelancer();
        $this->dompetBersaldo($freelancer);

        $this->actingAs($freelancer)
            ->post(route('dompet.tarik'), $this->dataTarik(['rekening_tujuan' => $rekening]))
            ->assertSessionHasErrors(['rekening_tujuan' => $pesan]);

        $this->assertSame(0, MutasiDompet::query()->count());
    }

    public function test_tolak_penarikan_tanpa_konfirmasi(): void
    {
        $freelancer = $this->buatFreelancer();
        $this->dompetBersaldo($freelancer);

        $this->actingAs($freelancer)
            ->post(route('dompet.tarik'), $this->dataTarik(['konfirmasi' => false]))
            ->assertSessionHasErrors(['konfirmasi' => 'Konfirmasi penarikan wajib disetujui.']);

        $this->assertSame(0, MutasiDompet::query()->count());
    }

    public function test_service_menolak_nominal_tidak_valid_tanpa_melewati_form_request(): void
    {
        $freelancer = $this->buatFreelancer();
        $this->dompetBersaldo($freelancer);

        $this->expectException(ValidationException::class);

        app(DompetService::class)->tarikSaldo($freelancer, '-1', '12345678');
    }

    public function test_service_menolak_penarikan_oleh_non_freelancer(): void
    {
        $klien = User::factory()->create(['role' => Role::KLIEN]);

        $this->expectException(AuthorizationException::class);

        app(DompetService::class)->tarikSaldo($klien, '1000', '12345678');
    }

    // ---------------------------------------------------------------------
    // Otorisasi per peran
    // ---------------------------------------------------------------------

    public function test_tamu_diarahkan_ke_login(): void
    {
        $this->get(route('dompet.index'))->assertRedirect(route('login'));
        $this->post(route('dompet.tarik'), $this->dataTarik())->assertRedirect(route('login'));
        $this->get(route('admin.dompet.index'))->assertRedirect(route('login'));
    }

    public function test_klien_dan_admin_tidak_dapat_membuka_atau_menarik_dompet(): void
    {
        $klien = User::factory()->create(['role' => Role::KLIEN]);
        KlienProfile::create(['user_id' => $klien->id, 'nama_organisasi' => 'Klien']);
        $admin = User::factory()->create(['role' => Role::ADMIN]);

        foreach ([$klien, $admin] as $user) {
            $this->actingAs($user)->get(route('dompet.index'))->assertForbidden();
            $this->actingAs($user)->post(route('dompet.tarik'), $this->dataTarik())->assertForbidden();
        }

        $this->assertSame(0, Dompet::query()->count());
    }

    public function test_freelancer_tanpa_profil_ditolak(): void
    {
        $freelancer = User::factory()->create(['role' => Role::FREELANCER]);

        $this->actingAs($freelancer)->get(route('dompet.index'))->assertForbidden();
        $this->actingAs($freelancer)->post(route('dompet.tarik'), $this->dataTarik())->assertForbidden();
    }

    public function test_freelancer_dan_klien_tidak_dapat_membuka_pemantauan_admin(): void
    {
        $freelancer = $this->buatFreelancer();
        $dompet = $this->dompetBersaldo($freelancer);
        $klien = User::factory()->create(['role' => Role::KLIEN]);

        foreach ([$freelancer, $klien] as $user) {
            $this->actingAs($user)->get(route('admin.dompet.index'))->assertForbidden();
            $this->actingAs($user)->get(route('admin.dompet.show', $dompet))->assertForbidden();
        }
    }

    // ---------------------------------------------------------------------
    // Pemantauan Admin
    // ---------------------------------------------------------------------

    public function test_admin_melihat_ringkasan_dan_daftar_dompet(): void
    {
        $admin = User::factory()->create(['role' => Role::ADMIN]);
        $a = $this->dompetBersaldo($this->buatFreelancer(), '600000.00');
        $this->dompetBersaldo($this->buatFreelancer(), '400000.00');
        MutasiDompet::factory()->kredit()->create(['dompet_id' => $a->id, 'nominal' => '800000.00', 'saldo_sesudah' => '800000.00']);
        MutasiDompet::factory()->debit()->create(['dompet_id' => $a->id, 'nominal' => '200000.00', 'saldo_sesudah' => '600000.00']);

        $this->actingAs($admin)
            ->get(route('admin.dompet.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('admin/dompet/index')
                ->where('ringkasan.jumlah_dompet', 2)
                ->where('ringkasan.total_saldo', '1000000.00')
                ->where('ringkasan.total_dilepas', '800000.00')
                ->where('ringkasan.jumlah_pelepasan', 1)
                ->where('ringkasan.total_ditarik', '200000.00')
                ->where('ringkasan.jumlah_penarikan', 1)
                ->has('dompet.data', 2)
                ->has('dompet.data.0', fn (Assert $baris) => $baris
                    ->hasAll(['id', 'freelancer', 'email', 'saldo', 'jumlah_mutasi', 'diperbarui'])));
    }

    public function test_admin_melihat_daftar_kosong(): void
    {
        $admin = User::factory()->create(['role' => Role::ADMIN]);

        $this->actingAs($admin)
            ->get(route('admin.dompet.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('ringkasan.jumlah_dompet', 0)
                ->where('ringkasan.total_saldo', '0.00')
                ->has('dompet.data', 0));
    }

    public function test_admin_melihat_rincian_mutasi_satu_dompet(): void
    {
        $admin = User::factory()->create(['role' => Role::ADMIN]);
        $freelancer = $this->buatFreelancer();
        $dompet = $this->dompetBersaldo($freelancer);
        MutasiDompet::factory()->count(2)->create(['dompet_id' => $dompet->id]);
        MutasiDompet::factory()->create(['dompet_id' => $this->dompetBersaldo($this->buatFreelancer())->id]);

        $this->actingAs($admin)
            ->get(route('admin.dompet.show', $dompet))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('admin/dompet/show')
                ->where('dompet.freelancer', $freelancer->name)
                ->where('ringkasan.saldo', '1000000.00')
                ->has('mutasi.data', 2));
    }

    public function test_admin_membuka_dompet_tidak_dikenal_mendapat_404(): void
    {
        $admin = User::factory()->create(['role' => Role::ADMIN]);

        $this->actingAs($admin)->get('/admin/dompet/999999')->assertNotFound();
    }

    // ---------------------------------------------------------------------
    // Migrasi dan factory
    // ---------------------------------------------------------------------

    public function test_migrasi_backfill_membuat_dompet_saldo_nol_untuk_freelancer_lama(): void
    {
        $dompetMigrasi = require database_path('migrations/2026_12_11_200001_create_dompet_table.php');
        $mutasiMigrasi = require database_path('migrations/2026_12_11_200002_create_mutasi_dompet_table.php');
        $mutasiMigrasi->down();
        $dompetMigrasi->down();

        $lama = $this->buatFreelancer();
        $this->assertFalse(Schema::hasTable('dompet'));

        $dompetMigrasi->up();
        $mutasiMigrasi->up();

        $this->assertDatabaseHas('dompet', [
            'freelancer_profile_id' => $lama->freelancerProfile->id,
            'saldo' => '0.00',
        ]);
    }

    public function test_factory_membuat_dompet_dan_mutasi_yang_valid(): void
    {
        $mutasi = MutasiDompet::factory()->debit()->create();

        $this->assertSame(TipeMutasi::DEBIT, $mutasi->tipe);
        $this->assertSame('0.00', $mutasi->dompet->saldo);
        $this->assertNotNull($mutasi->dompet->freelancerProfile->user);
    }
}
