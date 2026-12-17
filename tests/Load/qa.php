<?php

declare(strict_types=1);

use App\Models\User;
use App\Modules\Lamaran\Enums\StatusLamaran;
use App\Modules\Lamaran\Models\Lamaran;
use App\Modules\Lowongan\Models\KategoriKeahlian;
use App\Modules\Lowongan\Models\Lowongan;
use App\Modules\Pembayaran\Services\TagihanEscrowService;
use App\Modules\Profil\Models\FreelancerProfile;
use App\Modules\Profil\Models\KlienProfile;
use App\Modules\Proyek\Models\Proyek;
use App\Modules\Shared\Enums\Role;
use Database\Seeders\JenisDokumenSeeder;
use Database\Seeders\PengaturanSistemSeeder;
use Illuminate\Contracts\Console\Kernel as ConsoleKernel;
use Illuminate\Contracts\Http\Kernel as HttpKernel;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\DB;

$started = hrtime(true);
$web = PHP_SAPI === 'cli-server';
$runId = getenv('JOBMATE_LOAD_RUN_ID');
if (! $runId || ($web && ! hash_equals($runId, $_SERVER['HTTP_X_JOBMATE_LOAD_RUN'] ?? ''))) {
    http_response_code(404);
    exit(1);
}

define('LARAVEL_START', microtime(true));
$root = dirname(__DIR__, 2);
require $root.'/vendor/autoload.php';
$app = require $root.'/bootstrap/app.php';
$kernel = $app->make($web ? HttpKernel::class : ConsoleKernel::class);
$kernel->bootstrap();

$db = DB::connection();
$name = $db->getDatabaseName();
if (! $app->environment('testing') || $db->getDriverName() !== 'pgsql'
    || $db->getConfig('host') !== '127.0.0.1' || $db->getConfig('url')
    || $name !== getenv('DB_DATABASE')
    || ($web ? ! preg_match('/\Ajobmate_k6_[a-f0-9]{12}_uji\z/', $name) : $name !== 'postgres')) {
    throw new RuntimeException('Load tests require an isolated loopback PostgreSQL database.');
}

if ($web) {
    if (getenv('JOBMATE_LOAD_BROWSER') === '1') {
        $uri = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
        $public = $root.DIRECTORY_SEPARATOR.'public';
        $asset = is_string($uri) ? realpath($public.rawurldecode($uri)) : false;
        if ($asset !== false && str_starts_with($asset, $public.DIRECTORY_SEPARATOR) && is_file($asset)
            && preg_match('/\.(?:css|js|svg|ico|png|webp|jpe?g|woff2?)\z/i', $asset)) {
            return false;
        }
    }

    $sqlMs = 0;
    DB::listen(static function ($query) use (&$sqlMs): void {
        $sqlMs += $query->time;
    });

    $request = Request::capture();
    $response = $kernel->handle($request);
    $response->headers->set('X-JobMate-Load-Run', $runId);
    $response->headers->set('X-QA-App-Ms', (string) round((hrtime(true) - $started) / 1e6, 2));
    $response->headers->set('X-QA-Sql-Ms', (string) round($sqlMs, 2));
    $opcache = function_exists('opcache_get_status') && (opcache_get_status(false)['opcache_enabled'] ?? false);
    $response->headers->set('X-QA-Opcache', $opcache ? 'on' : 'off');
    $response->send();
    $kernel->terminate($request, $response);
    exit;
}

$database = 'jobmate_k6_'.bin2hex(random_bytes(6)).'_uji';
$db->getPdo()->exec('CREATE DATABASE '.$database);
config(['database.connections.pgsql.database' => $database]);
DB::purge('pgsql');
if (DB::selectOne('select current_database() as name')->name !== $database) {
    throw new RuntimeException('Unexpected load-test database.');
}
if (Artisan::call('migrate', ['--no-ansi' => true]) !== 0) {
    throw new RuntimeException('Load-test migration failed.');
}

$password = getenv('JOBMATE_LOAD_PASSWORD') ?: throw new RuntimeException('Missing QA password.');
(new PengaturanSistemSeeder)->run();
(new JenisDokumenSeeder)->run();
$category = KategoriKeahlian::create(['nama' => 'Desain QA', 'aktif' => true]);
$accounts = [];
$profiles = [];
for ($i = 0; $i < 24; $i++) {
    $role = [Role::ADMIN, Role::KLIEN, Role::FREELANCER][$i % 3];
    $email = "load-{$i}@jobmate.invalid";
    $user = User::factory()->create(['role' => $role, 'email' => $email, 'password' => $password]);
    $accounts[] = ['email' => $email, 'role' => strtolower($role->value)];
    $profiles[$i] = match ($role) {
        Role::KLIEN => KlienProfile::create(['user_id' => $user->id, 'nama_organisasi' => "Studio QA {$i}"]),
        Role::FREELANCER => FreelancerProfile::create(['user_id' => $user->id, 'bio' => 'Profil sintetis', 'total_bulan_pengalaman' => 18]),
        default => null,
    };
}

for ($i = 1; $i < 24; $i += 3) {
    for ($j = 0; $j < 15; $j++) {
        $job = Lowongan::create([
            'klien_profile_id' => $profiles[$i]->id, 'kategori_id' => $category->id,
            'mode' => 'Freelance', 'judul' => "Desain QA {$i}-{$j}",
            'deskripsi' => str_repeat('Deskripsi sintetis QA. ', 20),
            'anggaran_min' => '500000.00', 'anggaran_maks' => '2000000.00',
            'tenggat' => now()->addDays(10), 'status' => 'aktif', 'waktu_terbit' => now(),
        ]);
        Lamaran::create([
            'lowongan_id' => $job->id, 'freelancer_profile_id' => $profiles[$i + 1]->id,
            'status' => StatusLamaran::DIKIRIM, 'proposal' => 'Lamaran sintetis.',
            'penawaran_harga' => '1000000.00', 'estimasi_hari' => 7,
        ]);
    }
    for ($j = 0; $j < 4; $j++) {
        $project = Proyek::create([
            'klien_profile_id' => $profiles[$i]->id, 'freelancer_profile_id' => $profiles[$i + 1]->id,
            'status' => 'Menunggu Pendanaan', 'harga_disepakati' => '1000000.00',
        ]);
        app(TagihanEscrowService::class)->terbitkanTagihan($project->id, $profiles[$i]->user_id);
        $accounts[$i]['project'] = $project->id;
    }
}

echo json_encode(['database' => $database, 'accounts' => $accounts], JSON_THROW_ON_ERROR);
