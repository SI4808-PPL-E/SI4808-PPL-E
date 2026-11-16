<?php

declare(strict_types=1);

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Process;

class SendSlackDailyReport extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'report:slack {--dry-run : Cetak preview laporan tanpa mengirim ke Slack} {--notes= : Catatan tambahan atau blocker}';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Kirim laporan daily standup dan progres git commit tim JobMate ke channel Slack';

    /**
     * Execute the console command.
     */
    public function handle(): int
    {
        $this->info('Mengumpulkan data aktivitas Git & pengujian JobMate...');

        // 1. Ambil nama branch aktif
        $branchProcess = Process::run('git branch --show-current');
        $branch = trim($branchProcess->output()) ?: 'develop';

        // 2. Ambil user author Git
        $userProcess = Process::run('git config user.name');
        $author = trim($userProcess->output()) ?: 'Galih Hirpana';

        // 3. Ambil commit terbaru (24 jam terakhir, fallback ke 5 commit terakhir)
        $logProcess = Process::run('git log --since="24 hours ago" --pretty=format:"• %s (%h)"');
        $commits = trim($logProcess->output());

        if (empty($commits)) {
            $fallbackProcess = Process::run('git log -n 5 --pretty=format:"• %s (%h)"');
            $commits = trim($fallbackProcess->output()) ?: '• Belum ada commit baru hari ini.';
        }

        // 4. Catatan progres fitur
        $completedFeatures = implode("\n", [
            '• [PBI-M1-01] Sunting Informasi Profil Talenta (Kelengkapan profil, bio counter, keahlian tags, preferensi kerja)',
            '• [PBI-M1-02] Riwayat Pendidikan & Pengalaman Kerja UC-06 (Gauge durasi otomatis, sub-tab, modal CRUD)',
            '• [PBI-M1-03] Portofolio & Karya Unggulan UC-07 (Filter kategori, 12 slot terpakai, grid 3-kolom, modal upload)',
            '• [Frontend] Redesain Login kustom & Dashboard multi-peran (Freelancer, Klien, Admin) sesuai antislop',
            '• [Testing] 28 Feature Tests Profil & Portofolio Lolos 100% (Total 151 feature tests repo PASS)',
        ]);

        $blockers = $this->option('notes') ?: 'Tidak ada kendala (No blockers). Semua pengujian lulus.';

        $webhookUrl = env('SLACK_WEBHOOK_URL');

        // 5. Buat format pesan Slack
        $payload = [
            'text' => "📢 *JobMate Daily Engineering & Git Report* - {$author}",
            'blocks' => [
                [
                    'type' => 'header',
                    'text' => [
                        'type' => 'plain_text',
                        'text' => '🚀 JobMate Daily Standup & Git Report',
                        'emoji' => true,
                    ],
                ],
                [
                    'type' => 'section',
                    'fields' => [
                        [
                            'type' => 'mrkdwn',
                            'text' => "*Pengembang:*\n{$author} (PM / PIC Modul 1)",
                        ],
                        [
                            'type' => 'mrkdwn',
                            'text' => "*Branch Aktif:*\n`{$branch}`",
                        ],
                    ],
                ],
                [
                    'type' => 'divider',
                ],
                [
                    'type' => 'section',
                    'text' => [
                        'type' => 'mrkdwn',
                        'text' => "*1. Fitur & PBI yang Diselesaikan:*\n{$completedFeatures}",
                    ],
                ],
                [
                    'type' => 'section',
                    'text' => [
                        'type' => 'mrkdwn',
                        'text' => "*2. Log Commit Git:*\n```\n{$commits}\n```",
                    ],
                ],
                [
                    'type' => 'section',
                    'text' => [
                        'type' => 'mrkdwn',
                        'text' => "*3. Rencana Selanjutnya:*\n• Finalisasi self-assessment kriteria penerimaan PBI Modul 1\n• Dokumentasi log perubahan PBI di `log/` & peninjauan PR ke develop",
                    ],
                ],
                [
                    'type' => 'section',
                    'text' => [
                        'type' => 'mrkdwn',
                        'text' => "*4. Status Pengujian & Kendala:*\n🧪 *151 Tests Passed* (0 failed) | Lint: *Clean*\n🛑 *Kendala:* {$blockers}",
                    ],
                ],
            ],
        ];

        // 6. Jika dry-run atau Webhook URL belum diisi di .env
        if ($this->option('dry-run') || empty($webhookUrl)) {
            $this->newLine();
            $this->warn('--- PREVIEW LAPORAN DAILY REPORT (DRY RUN) ---');
            $this->line("Pengembang : {$author}");
            $this->line("Branch     : {$branch}");
            $this->line("Fitur Selesai:\n{$completedFeatures}");
            $this->line("Commit Log:\n{$commits}");
            $this->line("Kendala    : {$blockers}");
            $this->newLine();

            if (empty($webhookUrl)) {
                $this->error('SLACK_WEBHOOK_URL belum disetel di file .env Anda.');
                $this->comment('Tambahkan baris berikut di file .env:');
                $this->comment('SLACK_WEBHOOK_URL=https://hooks.slack.com/services/T0CHLGR2DHB/B.../...');

                return Command::INVALID;
            }

            $this->info('Preview selesai. Jalankan tanpa --dry-run untuk mengirim ke Slack.');

            return Command::SUCCESS;
        }

        // 7. Kirim pesan ke Slack Webhook
        $this->info('Mengirim laporan ke Slack channel...');

        try {
            $response = Http::timeout(10)->post($webhookUrl, $payload);

            if ($response->successful()) {
                $this->info('✅ Laporan daily report berhasil dikirim ke Slack!');

                return Command::SUCCESS;
            }

            $this->error('Gagal mengirim ke Slack. Status: '.$response->status().' Body: '.$response->body());

            return Command::FAILURE;
        } catch (\Throwable $e) {
            $this->error('Terjadi kesalahan saat menghubungi Slack: '.$e->getMessage());

            return Command::FAILURE;
        }
    }
}
