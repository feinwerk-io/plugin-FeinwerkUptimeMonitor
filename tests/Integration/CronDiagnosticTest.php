<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkUptimeMonitor\tests\Integration;

use Piwik\Config;
use Piwik\Container\StaticContainer;
use Piwik\Option;
use Piwik\Plugins\Diagnostics\Diagnostic\DiagnosticResult;
use Piwik\Plugins\FeinwerkUptimeMonitor\Diagnostic\CronCheck;
use Piwik\Plugins\FeinwerkUptimeMonitor\Runner\IntervalTracker;
use Piwik\Plugins\FeinwerkUptimeMonitor\tests\Fixtures\BrokenOption;
use Piwik\Tests\Framework\Fixture;
use Piwik\Tests\Framework\TestCase\IntegrationTestCase;

/**
 * Peter, "machen laut empfehlung": Matomo's System Check (Administration > Diagnostic > System Check) names a missing
 * system cron for the checks, with the cron line, as an informational row (never a warning or an error), only while no
 * system cron runs them and only while the checks may send anything.
 *
 * @group FeinwerkUptimeMonitor
 */
class CronDiagnosticTest extends IntegrationTestCase
{
    private const LABEL = 'Uptime Monitor: no cron for checks every minute';
    private const HELP = "Without a cron of its own, the checks run at most hourly, with Matomo's scheduled tasks, and alerts can come two"
        . " hours late or more. For the server administrator: for checks every minute, add this line to the cron of the Matomo"
        . " server (as the user that runs Matomo's other cron jobs).";

    private array $general = [];

    public function setUp(): void
    {
        parent::setUp();
        Fixture::loadAllTranslations();
        Option::delete(IntervalTracker::OPTION_RUNS);
        $this->general = Config::getInstance()->General;
        Config::getInstance()->FeinwerkUptimeMonitor = [];
    }

    public function tearDown(): void
    {
        Config::getInstance()->General = $this->general;
        Config::getInstance()->FeinwerkUptimeMonitor = [];
        Fixture::resetTranslations();
        parent::tearDown();
    }

    public function test_noCron_isOneInformationalRow_withTheCronLine(): void
    {
        $results = (new CronCheck())->execute();

        $this->assertCount(1, $results);
        $this->assertInstanceOf(DiagnosticResult::class, $results[0]);
        $this->assertSame(self::LABEL, $results[0]->getLabel());
        $this->assertCount(1, $results[0]->getItems());
        $this->assertSame(
            self::HELP . '<br><code>* * * * * php ' . rtrim(PIWIK_INCLUDE_PATH, '/') . '/console feinwerkuptimemonitor:check</code>',
            $results[0]->getItems()[0]->getComment()
        );
    }

    public function test_noCron_neverCountsAsAWarningOrAnError(): void
    {
        $results = (new CronCheck())->execute();

        // the row's own status: informational only, so the System Check's summary and diagnostics:run stay as they were
        $this->assertSame(DiagnosticResult::STATUS_OK, $results[0]->getStatus());
        $this->assertSame(DiagnosticResult::STATUS_INFORMATIONAL, $results[0]->getItems()[0]->getStatus());
    }

    public function test_cronRunsTheChecks_noRow(): void
    {
        $interval = new IntervalTracker();
        $now = time(); // read once: a second that passes in the loop would change the spacing
        foreach ([180, 120, 60] as $ago) {
            $interval->recordCommandRun($now - $ago);
        }

        $this->assertSame([], (new CronCheck())->execute());
    }

    public function test_twoRunsByHand_areNoCron_theRowStays(): void
    {
        $interval = new IntervalTracker();
        $interval->recordCommandRun(time() - 30);
        $interval->recordCommandRun(time());

        $this->assertCount(1, (new CronCheck())->execute());
    }

    /** A cron that runs the command every hour is no cron for checks every minute: the row says so and claims no more. */
    public function test_anHourlyCron_theRowStays_andDeniesNoCron(): void
    {
        $interval = new IntervalTracker();
        $now = time(); // read once: a second that passes in the loop would change the spacing
        foreach ([3 * 3600, 2 * 3600, 3600, 0] as $ago) {
            $interval->recordCommandRun($now - $ago);
        }
        $this->assertCount(1, (new CronCheck())->execute());
        foreach (['en', 'de', 'fr', 'es', 'it'] as $language) {
            $texts = json_decode((string) file_get_contents(__DIR__ . "/../../lang/$language.json"), true)['FeinwerkUptimeMonitor'];
            foreach (['DiagnosticNoCron', 'UiCronPageHint', 'UiCronPageHintStale'] as $key) {
                $this->assertSame(0, preg_match('/system cron|System-Cron|cron syst|cron del sistema|cron di sistema/i', $texts[$key]), "$language: $key");
            }
        }
    }

    /** Whatever fails, Matomo's System Check never breaks: no row then. */
    public function test_theRunsCannotBeRead_noRow_noError(): void
    {
        BrokenOption::on(IntervalTracker::OPTION_RUNS);
        try {
            $rows = (new CronCheck())->execute();
        } finally {
            Option::setSingletonInstance(null);
        }
        $this->assertSame([], $rows);
    }

    /** ... and it is the reading that fails there, not an empty list of runs. */
    public function test_theRunsCannotBeRead_theReadingThrows(): void
    {
        BrokenOption::on(IntervalTracker::OPTION_RUNS);
        $this->expectException(\RuntimeException::class);
        $this->expectExceptionMessage(BrokenOption::MESSAGE);
        try {
            (new IntervalTracker())->cronActive(time());
        } finally {
            Option::setSingletonInstance(null);
        }
    }

    public function test_internetFeaturesOff_noRow(): void
    {
        $this->internet(false);

        $this->assertSame([], (new CronCheck())->execute(), 'nothing is checked: a cron would change nothing');
    }

    public function test_internetFeaturesOffWithTheOptIn_theRowStays(): void
    {
        $this->internet(false);
        Config::getInstance()->FeinwerkUptimeMonitor = ['checkWithInternetFeaturesOff' => 1];

        $this->assertCount(1, (new CronCheck())->execute());
    }

    public function test_aPathWithMarkup_isShownAsText(): void
    {
        $this->assertSame(
            'Help.<br><code>* * * * * php /srv/a&amp;b/&lt;m&gt;/console feinwerkuptimemonitor:check</code>',
            CronCheck::comment('Help.', '* * * * * php /srv/a&b/<m>/console feinwerkuptimemonitor:check')
        );
    }

    public function test_registeredWithTheSystemChecksOptionalDiagnostics(): void
    {
        $optional = StaticContainer::get('diagnostics.optional');
        $ours = array_filter($optional, static fn($d): bool => $d instanceof CronCheck);

        $this->assertCount(1, $ours);
        foreach (['diagnostics.required', 'diagnostics.informational'] as $other) {
            $this->assertSame([], array_filter(StaticContainer::get($other), static fn($d): bool => $d instanceof CronCheck), $other);
        }
    }

    private function internet(bool $on): void
    {
        $general = Config::getInstance()->General;
        $general['enable_internet_features'] = $on ? 1 : 0;
        Config::getInstance()->General = $general;
    }
}
