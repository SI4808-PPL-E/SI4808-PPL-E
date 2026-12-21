<?php

declare(strict_types=1);

namespace Tests\Feature\Modul2;

use App\Models\User;
use App\Modules\Pembayaran\Enums\StatusInvoice;
use App\Modules\Pembayaran\Models\Invoice;
use App\Modules\Profil\Models\KlienProfile;
use App\Modules\Proyek\Enums\StatusProyek;
use App\Modules\Proyek\Models\Proyek;
use App\Modules\Shared\Enums\Role;
use App\Modules\Shared\Models\LogAktivitas;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class AnalitikAdminTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->withoutVite();
    }

    private function admin(): User
    {
        return User::factory()->admin()->create();
    }

    /**
     * @return array{nama:string,filter:array{mode_lowongan:?string},periode:array{dari:string,sampai:string}}
     */
    private function dataLaporan(string $nama = 'Laporan Desember'): array
    {
        return [
            'nama' => $nama,
            'filter' => ['mode_lowongan' => null],
            'periode' => ['dari' => '2026-12-01', 'sampai' => '2026-12-11'],
        ];
    }

    public function test_admin_melihat_agregat_dalam_periode_dan_perputaran_escrow(): void
    {
        $admin = $this->admin();
        $freelancer = User::factory()->create(['role' => Role::FREELANCER]);
        $klien = User::factory()->create(['role' => Role::KLIEN]);

        DB::table('users')->where('id', $freelancer->id)->update(['created_at' => '2026-12-02 10:00:00']);
        DB::table('users')->where('id', $klien->id)->update(['created_at' => '2026-11-30 10:00:00']);
        DB::table('users')->where('id', $admin->id)->update(['created_at' => '2026-12-03 10:00:00']);

        $this->actingAs($admin)
            ->get(route('admin.analitik.index', [
                'dari' => '2026-12-01',
                'sampai' => '2026-12-11',
            ]))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('admin/analitik/index')
                ->where('analitik.ringkasan.pendaftar', 1)
                ->where('analitik.tren.pendaftar.0.tanggal', '2026-12-02')
                ->where('analitik.funnel.0.jumlah', 0)
                ->where('analitik.funnel.1.konversi_dari_sebelumnya', null)
                ->where('analitik.escrow.status', 'tersedia')
                ->where('analitik.escrow.jumlah', '0.00')
                ->where('analitik.escrow.jumlah_tagihan', 0)
                ->has('laporanTersimpan', 0)
            );
    }

    public function test_perputaran_escrow_menghitung_tagihan_yang_disetor_pada_periode(): void
    {
        $admin = $this->admin();
        $klien = User::factory()->create(['role' => Role::KLIEN]);
        $freelancer = User::factory()->create(['role' => Role::FREELANCER]);
        $klienProfile = KlienProfile::create(['user_id' => $klien->id, 'nama_organisasi' => 'Klien Analitik']);
        $freelancerProfile = $freelancer->freelancerProfile()->create([]);

        $proyek = Proyek::create([
            'klien_profile_id' => $klienProfile->id,
            'freelancer_profile_id' => $freelancerProfile->id,
            'status' => StatusProyek::BERJALAN,
            'harga_disepakati' => '1500000.00',
        ]);

        Invoice::create([
            'proyek_id' => $proyek->id,
            'nominal_proyek' => '1500000.00',
            'persen_biaya_klien' => '5.00',
            'biaya_klien' => '75000.00',
            'persen_biaya_freelancer' => '5.00',
            'biaya_freelancer' => '75000.00',
            'total' => '1575000.00',
            'jatuh_tempo' => '2026-12-06 09:00:00',
            'waktu_bayar' => '2026-12-05 09:00:00',
            'status' => StatusInvoice::DANA_DITAHAN,
        ]);

        $this->actingAs($admin)
            ->get(route('admin.analitik.index', ['dari' => '2026-12-01', 'sampai' => '2026-12-11']))
            ->assertInertia(fn (Assert $page) => $page
                ->where('analitik.escrow.jumlah', '1575000.00')
                ->where('analitik.escrow.jumlah_tagihan', 1)
                ->where('analitik.escrow.pesan', ''));
    }

    public function test_funnel_menghitung_tahap_cohort_dan_menghormati_filter_mode(): void
    {
        $admin = $this->admin();
        $client = User::factory()->create(['role' => Role::KLIEN]);
        $clientProfile = $client->klienProfile()->create([
            'nama_organisasi' => 'Organisasi uji',
            'jenis' => 'UMKM',
            'alamat' => 'Alamat uji',
        ]);
        $freelancer = User::factory()->create(['role' => Role::FREELANCER]);
        $profile = $freelancer->freelancerProfile()->create();
        $categoryId = DB::table('kategori_keahlian')->insertGetId([
            'nama' => 'Teknologi uji',
            'aktif' => true,
            'created_at' => now(),
            'updated_at' => now(),
        ]);
        $karierJobId = DB::table('lowongan')->insertGetId([
            'klien_profile_id' => $clientProfile->id,
            'kategori_id' => $categoryId,
            'mode' => 'Karier',
            'judul' => 'Posisi cohort uji',
            'deskripsi' => 'Lowongan untuk pengujian funnel.',
            'anggaran_min' => '1000000.00',
            'anggaran_maks' => '2000000.00',
            'tenggat' => '2026-12-31',
            'status' => 'aktif',
            'created_at' => '2026-12-01 09:00:00',
            'updated_at' => '2026-12-01 09:00:00',
        ]);
        $applicationId = DB::table('lamaran')->insertGetId([
            'lowongan_id' => $karierJobId,
            'freelancer_profile_id' => $profile->id,
            'proposal' => 'Proposal cohort uji.',
            'penawaran_harga' => '1500000.00',
            'estimasi_hari' => 14,
            'status' => 'Accepted',
            'waktu_tinjau' => '2026-12-02 10:00:00',
            'created_at' => '2026-12-02 09:00:00',
            'updated_at' => '2026-12-02 10:00:00',
        ]);
        $projectId = DB::table('proyek')->insertGetId([
            'lamaran_id' => $applicationId,
            'klien_profile_id' => $clientProfile->id,
            'freelancer_profile_id' => $profile->id,
            'status' => 'Selesai',
            'tgl_mulai' => '2026-12-03 09:00:00',
            'tgl_selesai' => '2026-12-09 09:00:00',
            'harga_disepakati' => '1500000.00',
            'created_at' => '2026-12-02 10:00:00',
            'updated_at' => '2026-12-09 09:00:00',
        ]);
        DB::table('ulasan')->insert([
            'proyek_id' => $projectId,
            'pemberi_id' => $client->id,
            'penerima_id' => $freelancer->id,
            'rating' => 5,
            'komentar' => 'Ulasan cohort uji.',
            'created_at' => '2026-12-10 09:00:00',
            'updated_at' => '2026-12-10 09:00:00',
        ]);

        $otherFreelancer = User::factory()->create(['role' => Role::FREELANCER]);
        $otherProfile = $otherFreelancer->freelancerProfile()->create();
        $freelanceJobId = DB::table('lowongan')->insertGetId([
            'klien_profile_id' => $clientProfile->id,
            'kategori_id' => $categoryId,
            'mode' => 'Freelance',
            'judul' => 'Posisi beda mode',
            'deskripsi' => 'Tidak masuk cohort Karier.',
            'anggaran_min' => '1000000.00',
            'anggaran_maks' => '2000000.00',
            'tenggat' => '2026-12-31',
            'status' => 'aktif',
            'created_at' => '2026-12-01 09:00:00',
            'updated_at' => '2026-12-01 09:00:00',
        ]);
        DB::table('lamaran')->insert([
            'lowongan_id' => $freelanceJobId,
            'freelancer_profile_id' => $otherProfile->id,
            'proposal' => 'Proposal mode lain.',
            'penawaran_harga' => '1500000.00',
            'estimasi_hari' => 14,
            'status' => 'Dikirim',
            'created_at' => '2026-12-02 11:00:00',
            'updated_at' => '2026-12-02 11:00:00',
        ]);

        $this->actingAs($admin)
            ->get(route('admin.analitik.index', [
                'dari' => '2026-12-01',
                'sampai' => '2026-12-11',
                'mode_lowongan' => 'Karier',
            ]))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->where('analitik.filter.mode_lowongan', 'Karier')
                ->where('analitik.funnel.0.jumlah', 1)
                ->where('analitik.funnel.1.jumlah', 1)
                ->where('analitik.funnel.1.konversi_dari_sebelumnya', 100)
                ->where('analitik.funnel.3.jumlah', 1)
                ->where('analitik.funnel.4.label', 'Proyek mulai berjalan')
                ->where('analitik.funnel.4.jumlah', 1)
                ->where('analitik.funnel.5.jumlah', 1)
                ->where('analitik.funnel.6.jumlah', 1)
            );
    }

    public function test_non_admin_tidak_dapat_mengakses_analitik_atau_laporan(): void
    {
        foreach ([Role::FREELANCER, Role::KLIEN] as $role) {
            $user = User::factory()->create(['role' => $role]);

            $this->actingAs($user)
                ->get(route('admin.analitik.index'))
                ->assertForbidden();

            $this->actingAs($user)
                ->get(route('admin.analitik.ekspor'))
                ->assertForbidden();

            $this->actingAs($user)
                ->post(route('admin.analitik.laporan.simpan'), $this->dataLaporan())
                ->assertForbidden();
        }
    }

    public function test_laporan_dapat_disimpan_dan_perubahannya_dicatat(): void
    {
        $admin = $this->admin();

        $this->actingAs($admin)
            ->post(route('admin.analitik.laporan.simpan'), $this->dataLaporan())
            ->assertRedirect()
            ->assertSessionHasNoErrors();

        $laporan = DB::table('laporan_tersimpan')->where('admin_id', $admin->id)->sole();
        $this->assertSame('Laporan Desember', $laporan->nama);
        $this->assertSame('SIMPAN_LAPORAN_ANALITIK', LogAktivitas::query()->sole()->aksi);
    }

    public function test_nama_laporan_harus_unik_per_admin_dan_periode_valid(): void
    {
        $admin = $this->admin();
        $this->actingAs($admin)
            ->post(route('admin.analitik.laporan.simpan'), $this->dataLaporan())
            ->assertSessionHasNoErrors();

        $this->actingAs($admin)
            ->post(route('admin.analitik.laporan.simpan'), $this->dataLaporan())
            ->assertSessionHasErrors('nama');

        $invalid = $this->dataLaporan('Periode salah');
        $invalid['periode']['sampai'] = '2026-11-30';

        $this->actingAs($admin)
            ->post(route('admin.analitik.laporan.simpan'), $invalid)
            ->assertSessionHasErrors('periode.sampai');
    }

    public function test_laporan_hanya_dapat_dilihat_dan_dihapus_pemiliknya(): void
    {
        $pemilik = $this->admin();
        $laporan = $this->actingAs($pemilik)
            ->post(route('admin.analitik.laporan.simpan'), $this->dataLaporan())
            ->assertRedirect();
        $this->assertNotNull($laporan);

        $id = (int) DB::table('laporan_tersimpan')->where('admin_id', $pemilik->id)->value('id');
        $adminLain = $this->admin();

        $this->actingAs($adminLain)
            ->get(route('admin.analitik.laporan.buka', $id))
            ->assertForbidden();

        $this->actingAs($adminLain)
            ->delete(route('admin.analitik.laporan.hapus', $id))
            ->assertForbidden();

        $this->actingAs($adminLain)
            ->put(route('admin.analitik.laporan.perbarui', $id), $this->dataLaporan('Laporan diubah'))
            ->assertForbidden();

        $this->assertDatabaseHas('laporan_tersimpan', ['id' => $id, 'admin_id' => $pemilik->id]);
        $this->assertDatabaseHas('laporan_tersimpan', ['id' => $id, 'nama' => 'Laporan Desember']);
    }

    public function test_ekspor_csv_menggunakan_streamed_response(): void
    {
        $admin = $this->admin();

        $response = $this->actingAs($admin)
            ->get(route('admin.analitik.ekspor', [
                'dari' => '2026-12-01',
                'sampai' => '2026-12-11',
            ]));

        $response->assertOk()
            ->assertHeader('content-type', 'text/csv; charset=UTF-8')
            ->assertHeader('content-disposition');
        $this->assertStringContainsString('Pendaftar', $response->streamedContent());
        $this->assertStringContainsString('Proyek mulai berjalan', $response->streamedContent());
        $this->assertStringContainsString('"Perputaran escrow",tersedia,0.00', $response->streamedContent());
    }

    public function test_filter_dan_ekspor_menolak_rentang_tanggal_terbalik(): void
    {
        $admin = $this->admin();
        $periode = ['dari' => '2026-12-11', 'sampai' => '2026-12-01'];

        $this->actingAs($admin)
            ->get(route('admin.analitik.index', $periode))
            ->assertSessionHasErrors('sampai');

        $this->actingAs($admin)
            ->get(route('admin.analitik.ekspor', $periode))
            ->assertSessionHasErrors('sampai');
    }

    public function test_ekspor_csv_periode_kosong_tetap_menghasilkan_header_dan_baris_ringkasan(): void
    {
        $response = $this->actingAs($this->admin())
            ->get(route('admin.analitik.ekspor', [
                'dari' => '2000-01-01',
                'sampai' => '2000-01-02',
            ]));

        $response->assertOk()
            ->assertHeader('content-type', 'text/csv; charset=UTF-8');

        $csv = $response->streamedContent();
        $rows = array_map(
            static fn (string $row): array => str_getcsv($row),
            array_filter(explode("\n", trim($csv)))
        );
        $this->assertSame(['Metrik', 'Status', 'Jumlah', 'Konversi (%)'], $rows[0]);
        $this->assertSame(['Pendaftar', '', '0', ''], $rows[1]);
    }
}
