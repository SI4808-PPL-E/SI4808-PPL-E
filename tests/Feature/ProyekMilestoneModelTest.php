<?php

declare(strict_types=1);

namespace Tests\Feature;

use App\Models\User;
use App\Modules\Profil\Models\FreelancerProfile;
use App\Modules\Profil\Models\KlienProfile;
use App\Modules\Proyek\Enums\StatusProyek;
use App\Modules\Proyek\Enums\StatusTask;
use App\Modules\Proyek\Models\Milestone;
use App\Modules\Proyek\Models\Proyek;
use App\Modules\Shared\Enums\Role;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ProyekMilestoneModelTest extends TestCase
{
    use RefreshDatabase;

    public function test_total_bobot_mempertahankan_sen_pada_nominal_besar(): void
    {
        $proyek = new Proyek;
        $milestones = collect([new Milestone(['bobot_nominal' => '9000000000000.00'])]);
        for ($index = 0; $index < 100; $index++) {
            $milestones->push(new Milestone(['bobot_nominal' => '0.01']));
        }
        $proyek->setRelation('milestones', $milestones);

        $this->assertSame('9000000000001.00', $proyek->totalBobotNominal());
    }

    public function test_proyek_and_milestone_models_and_enums(): void
    {
        $klienUser = User::factory()->create(['role' => Role::KLIEN]);
        $klienProfile = KlienProfile::create([
            'user_id' => $klienUser->id,
            'nama_organisasi' => 'Toko Roti Lestari',
            'jenis' => 'UMKM',
            'alamat' => 'Jl. Merdeka No. 10',
        ]);

        $freelancerUser = User::factory()->create(['role' => Role::FREELANCER]);
        $freelancerProfile = FreelancerProfile::create([
            'user_id' => $freelancerUser->id,
            'bio' => 'UI/UX Designer',
            'total_bulan_pengalaman' => 18,
        ]);

        $proyek = Proyek::create([
            'klien_profile_id' => $klienProfile->id,
            'freelancer_profile_id' => $freelancerProfile->id,
            'status' => StatusProyek::BERJALAN,
            'tgl_mulai' => now(),
            'tgl_selesai' => now()->addDays(10),
            'harga_disepakati' => 1500000.00,
        ]);

        $this->assertSame(StatusProyek::BERJALAN, $proyek->status);
        $this->assertTrue($proyek->isBerjalan());
        $this->assertSame('1500000.00', (string) $proyek->harga_disepakati);
        $this->assertSame('0.00', $proyek->totalBobotNominal());

        $milestone1 = Milestone::create([
            'proyek_id' => $proyek->id,
            'judul' => 'Wireframe UX & Alur Transaksi',
            'bobot_nominal' => '450000.01',
            'deadline' => now()->addDays(3)->toDateString(),
            'status' => StatusTask::TODO,
        ]);

        $milestone2 = Milestone::create([
            'proyek_id' => $proyek->id,
            'judul' => 'Desain Visual Hi-Fi',
            'bobot_nominal' => '599999.98',
            'deadline' => now()->addDays(6)->toDateString(),
            'status' => StatusTask::PERLU_PERBAIKAN,
        ]);

        $milestone3 = Milestone::create([
            'proyek_id' => $proyek->id,
            'judul' => 'Prototipe Interaktif',
            'bobot_nominal' => '450000.02',
            'deadline' => now()->addDays(10)->toDateString(),
            'status' => StatusTask::DONE,
        ]);

        $this->assertTrue($milestone1->isToDo());
        $this->assertTrue($milestone1->canBeMarkedDone());

        $this->assertTrue($milestone2->isPerluPerbaikan());
        $this->assertTrue($milestone2->canBeMarkedDone());

        $this->assertTrue($milestone3->isDone());
        $this->assertFalse($milestone3->canBeMarkedDone());

        $this->assertSame('1500000.01', $proyek->totalBobotNominal());
        $this->assertCount(3, $proyek->milestones);
        $this->assertSame('1500000.01', $proyek->totalBobotNominal());
        $this->assertSame($proyek->id, $milestone1->proyek->id);
    }
}
