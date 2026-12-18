<?php

use Illuminate\Http\Client\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Process;
use Tests\TestCase;

class SendSlackDailyReportTest extends TestCase
{
    public function test_sends_only_report_details_and_test_evidence_provided_by_the_caller(): void
    {
        Http::fake();
        Process::fake();
        config(['services.slack.webhook_url' => 'https://hooks.slack.test/daily']);

        $this->artisan('report:slack', [
            '--features' => 'KE-25: analitik Modul 2',
            '--next-steps' => 'UAT oleh anggota kedua',
            '--tests' => '11 passed (135 assertions); Pint lulus',
            '--notes' => 'UAT belum dilakukan',
        ])->assertExitCode(0);

        Http::assertSent(function (Request $request): bool {
            $body = json_encode($request->data(), JSON_THROW_ON_ERROR);

            return $request->url() === 'https://hooks.slack.test/daily'
                && str_contains($body, 'KE-25: analitik Modul 2')
                && str_contains($body, 'UAT oleh anggota kedua')
                && str_contains($body, '11 passed (135 assertions); Pint lulus')
                && str_contains($body, 'UAT belum dilakukan')
                && ! str_contains($body, '151 Tests Passed')
                && ! str_contains($body, 'PIC Modul 1');
        });
    }

    public function test_previews_honestly_when_no_test_result_or_blocker_was_supplied(): void
    {
        Process::fake();
        config(['services.slack.webhook_url' => null]);

        $this->artisan('report:slack', ['--dry-run' => true])
            ->expectsOutputToContain('Belum dicantumkan; command ini tidak menjalankan pengujian.')
            ->expectsOutputToContain('Kendala    : Belum dicantumkan.')
            ->assertExitCode(0);
    }

    public function test_truncates_long_commit_log_to_slack_section_limit(): void
    {
        Http::fake();
        config(['services.slack.webhook_url' => 'https://hooks.slack.test/daily']);
        Process::fake([
            'git branch --show-current' => Process::result(output: 'feat/noval'),
            'git config user.name' => Process::result(output: 'Noval'),
            'git log --since="24 hours ago" --pretty=format:"• %s (%h)"' => Process::result(
                output: str_repeat(str_repeat('x', 100)."\n", 40),
            ),
        ]);

        $this->artisan('report:slack')->assertExitCode(0);

        Http::assertSent(function (Request $request): bool {
            $text = $request->data()['blocks'][4]['text']['text'];

            return mb_strlen($text) <= 3000
                && str_contains($text, '…')
                && str_ends_with($text, "\n```");
        });
    }

    public function test_sanitizes_commit_fences_and_uses_five_commit_fallback(): void
    {
        Http::fake();
        config(['services.slack.webhook_url' => 'https://hooks.slack.test/daily']);
        Process::fake([
            'git branch --show-current' => Process::result(output: 'feat/noval'),
            'git config user.name' => Process::result(output: 'Noval'),
            'git log --since="24 hours ago" --pretty=format:"• %s (%h)"' => Process::result(output: ''),
            'git log -n 5 --pretty=format:"• %s (%h)"' => Process::result(
                output: "commit one\ncommit ```two\ncommit three\ncommit four\ncommit five",
            ),
        ]);

        $this->artisan('report:slack')->assertExitCode(0);

        Http::assertSent(function (Request $request): bool {
            $text = $request->data()['blocks'][4]['text']['text'];

            return str_contains($text, 'commit one')
                && str_contains($text, "commit ``\u{200B}`two")
                && str_contains($text, 'commit five')
                && ! str_contains($text, 'commit ```two')
                && str_ends_with($text, "\n```");
        });
    }
}
