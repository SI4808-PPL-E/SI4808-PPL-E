<?php

declare(strict_types=1);

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Process;

class SendSlackDailyReport extends Command
{
    private const SLACK_SECTION_TEXT_LIMIT = 3000;

    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'report:slack
        {--dry-run : Cetak preview laporan tanpa mengirim ke Slack}
        {--features= : Ringkasan fitur atau PBI yang dikerjakan}
        {--next-steps= : Rencana pekerjaan berikutnya}
        {--tests= : Hasil pengujian dan lint yang benar-benar dijalankan}
        {--notes= : Catatan tambahan atau blocker}';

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
        $author = trim($userProcess->output()) ?: 'Nama Git belum dikonfigurasi';

        // 3. Ambil commit terbaru (24 jam terakhir, fallback ke 5 commit terakhir)
        $logProcess = Process::run('git log --since="24 hours ago" --pretty=format:"• %s (%h)"');
        $commits = trim($logProcess->output());

        if (empty($commits)) {
            $fallbackProcess = Process::run('git log -n 5 --pretty=format:"• %s (%h)"');
            $commits = trim($fallbackProcess->output()) ?: '• Belum ada commit baru hari ini.';
        }

        $commits = str_replace('```', "``\u{200B}`", $commits);
        $commitSectionPrefix = "*2. Log Commit Git:*\n```\n";
        $commitSectionSuffix = "\n```";
        $availableCommitCharacters = self::SLACK_SECTION_TEXT_LIMIT
            - mb_strlen($commitSectionPrefix.$commitSectionSuffix);

        if (mb_strlen($commits) > $availableCommitCharacters) {
            $commits = mb_substr($commits, 0, $availableCommitCharacters - 1).'…';
        }

        $completedFeatures = trim((string) $this->option('features')) ?: 'Tidak dicantumkan; lihat log commit.';
        $nextSteps = trim((string) $this->option('next-steps')) ?: 'Belum dicantumkan.';
        $testStatus = trim((string) $this->option('tests')) ?: 'Belum dicantumkan; command ini tidak menjalankan pengujian.';
        $blockers = trim((string) $this->option('notes')) ?: 'Belum dicantumkan.';
        $webhookUrl = config('services.slack.webhook_url');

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
                            'text' => "*Pengembang:*\n{$author}",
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
                        'text' => "*1. Fitur & PBI yang Dilaporkan:*\n{$completedFeatures}",
                    ],
                ],
                [
                    'type' => 'section',
                    'text' => [
                        'type' => 'mrkdwn',
                        'text' => $commitSectionPrefix.$commits.$commitSectionSuffix,
                    ],
                ],
                [
                    'type' => 'section',
                    'text' => [
                        'type' => 'mrkdwn',
                        'text' => "*3. Rencana Selanjutnya:*\n{$nextSteps}",
                    ],
                ],
                [
                    'type' => 'section',
                    'text' => [
                        'type' => 'mrkdwn',
                        'text' => "*4. Status Pengujian & Kendala:*\n🧪 {$testStatus}\n🛑 *Kendala:* {$blockers}",
                    ],
                ],
            ],
        ];

        if ($this->option('dry-run')) {
            $this->newLine();
            $this->warn('--- PREVIEW LAPORAN DAILY REPORT (DRY RUN) ---');
            $this->line("Pengembang : {$author}");
            $this->line("Branch     : {$branch}");
            $this->line("Fitur/PBI:\n{$completedFeatures}");
            $this->line("Commit Log:\n{$commits}");
            $this->line("Rencana    : {$nextSteps}");
            $this->line("Pengujian  : {$testStatus}");
            $this->line("Kendala    : {$blockers}");
            $this->newLine();

            $this->info('Preview selesai. Jalankan tanpa --dry-run untuk mengirim ke Slack.');

            return Command::SUCCESS;
        }

        if (empty($webhookUrl)) {
            $this->error('SLACK_WEBHOOK_URL belum disetel pada konfigurasi environment.');

            return Command::INVALID;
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
