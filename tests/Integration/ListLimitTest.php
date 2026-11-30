<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkUptimeMonitor\tests\Integration;

use Piwik\Config;
use Piwik\Db;
use Piwik\Piwik;
use Piwik\Plugins\API\Controller;
use Piwik\Plugins\FeinwerkUptimeMonitor\API;
use Piwik\Plugins\FeinwerkUptimeMonitor\Check\CheckResult;
use Piwik\Plugins\FeinwerkUptimeMonitor\Check\Kind;
use Piwik\Plugins\FeinwerkUptimeMonitor\Check\Outcome;
use Piwik\Plugins\FeinwerkUptimeMonitor\External\ExternalResults;
use Piwik\Plugins\FeinwerkUptimeMonitor\FeinwerkUptimeMonitor;
use Piwik\Plugins\FeinwerkUptimeMonitor\Store\IncidentStore;
use Piwik\Plugins\FeinwerkUptimeMonitor\Store\Schema;
use Piwik\Plugins\FeinwerkUptimeMonitor\Store\Sql;
use Piwik\Plugins\FeinwerkUptimeMonitor\Store\StateStore;
use Piwik\Plugins\FeinwerkUptimeMonitor\Store\TargetStore;
use Piwik\Plugins\FeinwerkUptimeMonitor\tests\Fixtures\OfflineRunner;
use Piwik\Plugins\SitesManager\Model as SitesModel;
use Piwik\Tests\Framework\Fixture;
use Piwik\Tests\Framework\Mock\FakeAccess;
use Piwik\Tests\Framework\TestCase\IntegrationTestCase;

/**
 * What an HTTP client of the API gets, through Matomo's own API controller: every method that returns a plain list is cut at
 * 100 rows unless the request names filter_limit (-1: all), as the docblocks say and as the screens ask (vue/src/api.ts). The
 * methods' own bounds stay (the limit of getIncidents). Fixed days, no dependence on today.
 *
 * @group FeinwerkUptimeMonitor
 */
class ListLimitTest extends IntegrationTestCase
{
    /** rows of each list, more than Matomo's 100 */
    private const ROWS = 130;

    private array $get;
    private array $post;

    public function provideContainerConfig()
    {
        return ['Piwik\\Access' => new FakeAccess()];
    }

    public function setUp(): void
    {
        parent::setUp();
        [$this->get, $this->post] = [$_GET, $_POST];
        FakeAccess::clearAccess(true);
        Fixture::loadAllTranslations();
        (new FeinwerkUptimeMonitor())->install();
        OfflineRunner::clearTables();
        Fixture::createWebsite('2024-01-01 00:00:00', 0, 'Shop', 'https://shop.example/');
    }

    public function tearDown(): void
    {
        [$_GET, $_POST] = [$this->get, $this->post];
        Fixture::resetTranslations();
        parent::tearDown();
    }

    /** the answer of index.php?module=API&format=json, as Matomo's API controller gives it */
    private static function http(string $method, array $params): array
    {
        $_GET = ['module' => 'API', 'method' => 'FeinwerkUptimeMonitor.' . $method, 'format' => 'json'] + array_map('strval', $params);
        $_POST = [];
        $answer = (string) (new Controller())->index();
        $decoded = json_decode($answer, true);
        self::assertIsArray($decoded, $answer);
        self::assertArrayNotHasKey('result', $decoded, $answer);

        return $decoded;
    }

    /** without filter_limit the first 100 rows, with -1 all of them, in the same order */
    private function assertCutUnlessAsked(string $method, array $params, int $count): void
    {
        $this->assertSame('100', (string) Config::getInstance()->General['API_datatable_default_limit']);
        $all = self::http($method, ['filter_limit' => -1] + $params);
        $this->assertCount($count, $all, "$method with filter_limit -1");
        // without the days a certificate has left: a run across midnight
        $rows = static fn(array $list): array => array_map(static fn(array $row): array => array_diff_key($row, ['daysLeft' => 0]), $list);
        $this->assertSame($rows(array_slice($all, 0, 100)), $rows(self::http($method, $params)), "$method as Matomo cuts it");
    }

    /** @return int[] ids of the containers of website 1 */
    private static function containers(int $count = self::ROWS): array
    {
        $specs = [];
        for ($i = 0; $i < $count; $i++) {
            $specs[] = ['idSite' => 1, 'key' => sprintf('ctr:C%03d', $i), 'kind' => Kind::CONTAINER, 'url' => "https://c$i.example/container.js", 'extra' => []];
        }
        (new TargetStore())->syncDefaults($specs);

        return array_map(static fn($target): int => $target->id, (new TargetStore())->forSite(1));
    }

    public function test_getUptime(): void
    {
        self::containers();
        $this->assertCutUnlessAsked('getUptime', ['idSite' => 1, 'period' => 'day', 'date' => '2024-03-14'], self::ROWS);
    }

    public function test_getResponseTimes_theDaysOfAYear(): void
    {
        $id = (new TargetStore())->processingTargetId();
        $rows = [];
        for ($day = 0; $day < 366; $day++) {
            $rows[] = [$id, gmdate('Y-m-d', strtotime('2024-01-01 UTC') + $day * 86400), StateStore::LOCAL, 5, 20, 30, 40];
        }
        Sql::insertRows(Schema::table(Schema::DAY), ['idtarget', 'day', 'source', 'samples', 'ms_p50', 'ms_p95', 'ms_max'], $rows);
        $year = ['idSite' => 0, 'period' => 'year', 'date' => '2024-03-14', 'targetKey' => 'processing'];
        foreach (['timeline', 'day', 'auto'] as $grain) {
            $this->assertCutUnlessAsked('getResponseTimes', $year + ['grain' => $grain], 366);
        }
    }

    public function test_getIncidents_andItsOwnLimit(): void
    {
        $id = self::containers(1)[0];
        $rows = [];
        for ($i = 0; $i < 1100; $i++) {
            $start = strtotime('2024-03-14 00:00:00 UTC') + $i * 60;
            $rows[] = [$id, StateStore::LOCAL, IncidentStore::OUTAGE, gmdate('Y-m-d H:i:s', $start), gmdate('Y-m-d H:i:s', $start + 30), Outcome::TIMEOUT, 1];
        }
        Sql::insertRows(Schema::table(Schema::INCIDENT), ['idtarget', 'source', 'kind', 'started_at', 'ended_at', 'cause', 'down_samples'], $rows);
        $day = ['idSite' => 1, 'period' => 'day', 'date' => '2024-03-14'];
        $this->assertCutUnlessAsked('getIncidents', $day + ['limit' => 1000], 1000);
        // the method's own limit stays, whatever filter_limit says: default 100, at most 1000
        $this->assertCount(100, self::http('getIncidents', $day + ['filter_limit' => -1]));
        $this->assertCount(120, self::http('getIncidents', $day + ['filter_limit' => -1, 'limit' => 120]));
        $this->assertCount(5, self::http('getIncidents', $day + ['filter_limit' => -1, 'limit' => 5]));
        $this->assertCount(1000, API::getInstance()->getIncidents(1, 'day', '2024-03-14', 'all', 1000), 'called in PHP nothing cuts');
        $this->expectExceptionMessage("'limit'");
        API::getInstance()->getIncidents(1, 'day', '2024-03-14', 'all', 1001);
    }

    public function test_getCertificates(): void
    {
        $results = array_map(static fn(int $id): CheckResult => new CheckResult($id, Outcome::UP, null, null, 200, ['total' => 50], '2099-01-01', '2024-03-14 10:00:00'),
            self::containers());
        (new StateStore())->upsertMany($results, StateStore::LOCAL);
        $this->assertCutUnlessAsked('getCertificates', ['idSite' => 1], self::ROWS);
    }

    public function test_getSitesOverview(): void
    {
        $sites = new SitesModel();
        $specs = [['idSite' => 0, 'key' => 'ui', 'kind' => Kind::UI, 'url' => 'https://matomo.example/', 'extra' => []]];
        for ($i = 0; $i < self::ROWS; $i++) {
            $id = (int) $sites->createSite(['name' => "Website $i", 'main_url' => "https://w$i.example", 'ts_created' => '2024-01-01 00:00:00', 'timezone' => 'UTC']);
            $specs[] = ['idSite' => $id, 'key' => 'web:main', 'kind' => Kind::WEB, 'url' => "https://w$i.example/", 'extra' => []];
        }
        (new TargetStore())->syncDefaults($specs);
        $this->assertCutUnlessAsked('getSitesOverview', [], 1 + self::ROWS);
    }

    public function test_getExternalSources(): void
    {
        Piwik::addAction(ExternalResults::EVENT_SOURCES, static function (&$sources): void {
            for ($i = 0; $i < self::ROWS; $i++) {
                $sources[] = ['name' => "Source $i", 'active' => false, 'reachedAt' => null, 'settingsUrl' => null];
            }
        });
        $this->assertCutUnlessAsked('getExternalSources', [], self::ROWS);
    }

    /** An object with lists inside is never cut. */
    public function test_theMethodsWithAnObject_areWhole(): void
    {
        self::containers();
        $this->assertCount(self::ROWS, self::http('getTargets', ['idSite' => 1])['targets']);
        $this->assertCount(self::ROWS, self::http('getStatus', ['idSite' => 1])['targets']);
        $this->assertCount(366, self::http('getTimeline', ['idSite' => 1, 'period' => 'year', 'date' => '2024-03-14'])['cells']);
    }
}
