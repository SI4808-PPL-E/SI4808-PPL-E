<?php

declare(strict_types=1);

namespace Tests\Browser\Concerns;

use App\Models\User;
use App\Modules\Profil\Models\FreelancerProfile;
use Facebook\WebDriver\WebDriverBy;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Laravel\Dusk\Browser;

trait InteractsWithJobMate
{
    /**
     * @var list<int>
     */
    protected array $createdUserIds = [];

    /**
     * @var list<int>
     */
    protected array $createdKeahlianIds = [];

    /**
     * @var list<int>
     */
    protected array $createdKategoriIds = [];

    /**
     * @var list<string>
     */
    protected array $createdTempFiles = [];

    /**
     * @var list<string>
     */
    protected array $createdStoragePaths = [];

    protected function setUpJobMateFixtures(): void
    {
        $this->createdUserIds = [];
        $this->createdKeahlianIds = [];
        $this->createdKategoriIds = [];
        $this->createdTempFiles = [];
        $this->createdStoragePaths = [];
    }

    protected function tearDownJobMateFixtures(): void
    {
        foreach ($this->createdTempFiles as $path) {
            if (is_file($path)) {
                @unlink($path);
            }
        }

        $profileIds = $this->createdUserIds === []
            ? []
            : DB::table('freelancer_profiles')
                ->whereIn('user_id', $this->createdUserIds)
                ->pluck('id')
                ->map(static fn (int|string $id): int => (int) $id)
                ->all();

        $cvPaths = $profileIds === []
            ? []
            : DB::table('freelancer_profiles')
                ->whereIn('id', $profileIds)
                ->whereNotNull('cv_path')
                ->pluck('cv_path')
                ->all();

        foreach (array_unique(array_merge($cvPaths, $this->createdStoragePaths)) as $storagePath) {
            if (is_string($storagePath) && $storagePath !== '' && Storage::disk('local')->exists($storagePath)) {
                Storage::disk('local')->delete($storagePath);
            }
        }

        if ($this->createdUserIds !== []) {
            $klienProfileIds = DB::table('klien_profiles')
                ->whereIn('user_id', $this->createdUserIds)
                ->pluck('id')
                ->map(static fn (int|string $id): int => (int) $id)
                ->all();

            $lowonganIds = $klienProfileIds === []
                ? []
                : DB::table('lowongan')
                    ->whereIn('klien_profile_id', $klienProfileIds)
                    ->pluck('id')
                    ->map(static fn (int|string $id): int => (int) $id)
                    ->all();

            $lamaranIds = [];
            if ($lowonganIds !== [] || $profileIds !== []) {
                $lamaranIds = DB::table('lamaran')
                    ->when($lowonganIds !== [], fn ($q) => $q->whereIn('lowongan_id', $lowonganIds))
                    ->when(
                        $profileIds !== [],
                        fn ($q) => $lowonganIds !== []
                            ? $q->orWhereIn('freelancer_profile_id', $profileIds)
                            : $q->whereIn('freelancer_profile_id', $profileIds)
                    )
                    ->pluck('id')
                    ->map(static fn (int|string $id): int => (int) $id)
                    ->all();
            }

            $proyekIds = [];
            if ($lamaranIds !== [] || $klienProfileIds !== [] || $profileIds !== []) {
                $proyekIds = DB::table('proyek')
                    ->where(function ($query) use ($lamaranIds, $klienProfileIds, $profileIds): void {
                        $applied = false;
                        if ($lamaranIds !== []) {
                            $query->whereIn('lamaran_id', $lamaranIds);
                            $applied = true;
                        }
                        if ($klienProfileIds !== []) {
                            $applied
                                ? $query->orWhereIn('klien_profile_id', $klienProfileIds)
                                : $query->whereIn('klien_profile_id', $klienProfileIds);
                            $applied = true;
                        }
                        if ($profileIds !== []) {
                            $applied
                                ? $query->orWhereIn('freelancer_profile_id', $profileIds)
                                : $query->whereIn('freelancer_profile_id', $profileIds);
                        }
                    })
                    ->pluck('id')
                    ->map(static fn (int|string $id): int => (int) $id)
                    ->all();
            }

            if ($proyekIds !== []) {
                DB::table('ulasan')->whereIn('proyek_id', $proyekIds)->delete();
                DB::table('milestone')->whereIn('proyek_id', $proyekIds)->delete();
                DB::table('proyek')->whereIn('id', $proyekIds)->delete();
            }

            if ($lamaranIds !== []) {
                DB::table('lamaran')->whereIn('id', $lamaranIds)->delete();
            }

            if ($lowonganIds !== []) {
                DB::table('lowongan')->whereIn('id', $lowonganIds)->delete();
            }

            if ($profileIds !== []) {
                DB::table('freelancer_keahlian')->whereIn('freelancer_profile_id', $profileIds)->delete();
                DB::table('log_aktivitas')
                    ->where('entitas_tipe', FreelancerProfile::class)
                    ->whereIn('entitas_id', $profileIds)
                    ->delete();
                DB::table('freelancer_profiles')->whereIn('id', $profileIds)->delete();
            }

            if ($klienProfileIds !== []) {
                DB::table('klien_profiles')->whereIn('id', $klienProfileIds)->delete();
            }

            DB::table('laporan_tersimpan')->whereIn('admin_id', $this->createdUserIds)->delete();
            DB::table('log_aktivitas')->whereIn('user_id', $this->createdUserIds)->delete();
            DB::table('sessions')->whereIn('user_id', $this->createdUserIds)->delete();
            DB::table('users')->whereIn('id', $this->createdUserIds)->delete();
        }

        if ($this->createdKeahlianIds !== []) {
            DB::table('freelancer_keahlian')->whereIn('keahlian_id', $this->createdKeahlianIds)->delete();
            DB::table('keahlian')->whereIn('id', $this->createdKeahlianIds)->delete();
        }

        if ($this->createdKategoriIds !== []) {
            DB::table('kategori_keahlian')->whereIn('id', $this->createdKategoriIds)->delete();
        }
    }

    protected function trackUser(User $user): User
    {
        $this->createdUserIds[] = $user->id;

        return $user;
    }

    protected function loginViaForm(Browser $browser, string $email, string $password = 'password'): void
    {
        $browser->logout()
            ->visit('/login')
            ->waitFor('#email', 10)
            ->type('#email', $email)
            ->type('#password', $password)
            ->press('Melanjutkan')
            ->waitForLocation('/dashboard', 15);
    }

    protected function setReactDateInput(Browser $browser, string $selector, string $isoDate): void
    {
        $this->setReactInputValue($browser, $selector, $isoDate);
    }

    protected function setReactTextInput(Browser $browser, string $selector, string $value): void
    {
        $this->setReactInputValue($browser, $selector, $value);
    }

    private function setReactInputValue(Browser $browser, string $selector, string $value): void
    {
        $selectorJson = json_encode($selector, JSON_THROW_ON_ERROR);
        $valueJson = json_encode($value, JSON_THROW_ON_ERROR);

        $browser->script([
            "(() => {
                const el = document.querySelector({$selectorJson});
                if (!el) throw new Error('Input not found: ' + {$selectorJson});
                const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
                setter.call(el, {$valueJson});
                el.dispatchEvent(new Event('input', { bubbles: true }));
                el.dispatchEvent(new Event('change', { bubbles: true }));
            })();",
        ]);
        $browser->pause(100);
    }

    protected function buatFileSementara(string $filename, int $byteSize, string $contentPrefix = "%PDF-1.4\n"): string
    {
        $dir = storage_path('app/dusk-temp');
        if (! is_dir($dir)) {
            mkdir($dir, 0777, true);
        }

        $path = $dir.DIRECTORY_SEPARATOR.uniqid('dusk_', true).'_'.$filename;
        $content = $contentPrefix;
        if (strlen($content) < $byteSize) {
            $content .= str_repeat('0', $byteSize - strlen($content));
        }

        file_put_contents($path, $content);
        $this->createdTempFiles[] = $path;

        return $path;
    }

    protected function clickRowButton(Browser $browser, string $cellText, string $buttonText): void
    {
        $xpath = $this->rowButtonXpath($cellText, $buttonText);
        $browser->waitUsing(10, 100, fn (): bool => count($browser->driver->findElements(WebDriverBy::xpath($xpath))) > 0);
        $browser->driver->findElement(WebDriverBy::xpath($xpath))->click();
    }

    protected function waitForRowButton(Browser $browser, string $cellText, string $buttonText, int $seconds = 10): void
    {
        $xpath = $this->rowButtonXpath($cellText, $buttonText);
        $browser->waitUsing($seconds, 100, fn (): bool => count($browser->driver->findElements(WebDriverBy::xpath($xpath))) > 0);
    }

    protected function waitUntilRowMissing(Browser $browser, string $cellText, int $seconds = 10): void
    {
        $xpath = sprintf('//tr[td[normalize-space(.)=%s]]', $this->xpathLiteral($cellText));
        $browser->waitUsing($seconds, 100, fn (): bool => count($browser->driver->findElements(WebDriverBy::xpath($xpath))) === 0);
    }

    protected function clickCheckboxForLabel(Browser $browser, string $labelText): void
    {
        $xpath = sprintf('//label[contains(normalize-space(.), %s)]//input[@type="checkbox"]', $this->xpathLiteral($labelText));
        $browser->waitUsing(10, 100, fn (): bool => count($browser->driver->findElements(WebDriverBy::xpath($xpath))) > 0);
        $browser->driver->findElement(WebDriverBy::xpath($xpath))->click();
    }

    protected function isCheckboxDisabledForLabel(Browser $browser, string $labelText): bool
    {
        $xpath = sprintf('//label[contains(normalize-space(.), %s)]//input[@type="checkbox"]', $this->xpathLiteral($labelText));

        return $browser->driver->findElement(WebDriverBy::xpath($xpath))->getAttribute('disabled') !== null;
    }

    protected function assertRowText(Browser $browser, string $cellText, string $expectedText): void
    {
        $xpath = sprintf('//tr[td[normalize-space(.)=%s]]', $this->xpathLiteral($cellText));
        $rowText = $browser->driver->findElement(WebDriverBy::xpath($xpath))->getText();

        $this->assertStringContainsString($expectedText, $rowText);
    }

    protected function assertRowMissingButton(Browser $browser, string $cellText, string $buttonText): void
    {
        $xpath = $this->rowButtonXpath($cellText, $buttonText);

        $this->assertCount(0, $browser->driver->findElements(WebDriverBy::xpath($xpath)));
    }

    private function rowButtonXpath(string $cellText, string $buttonText): string
    {
        return sprintf(
            '//tr[td[normalize-space(.)=%s]]//button[normalize-space(.)=%s]',
            $this->xpathLiteral($cellText),
            $this->xpathLiteral($buttonText)
        );
    }

    protected function xpathLiteral(string $value): string
    {
        if (! str_contains($value, "'")) {
            return "'{$value}'";
        }

        if (! str_contains($value, '"')) {
            return "\"{$value}\"";
        }

        $parts = explode("'", $value);

        return 'concat('.implode(', "\'", ', array_map(static fn (string $part): string => "'{$part}'", $parts)).')';
    }
}
