<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkUptimeMonitor\tests\Integration;

use Piwik\Plugins\FeinwerkUptimeMonitor\FeinwerkUptimeMonitor;
use Piwik\Plugins\FeinwerkUptimeMonitor\tests\Unit\Sentinel\SentinelStubs;
use Piwik\Tests\Framework\TestCase\IntegrationTestCase;

/**
 * The plugin adds all its checks to Feinwerk Sentinel (event FeinwerkSentinel.registerChecks).
 *
 * @group FeinwerkUptimeMonitor
 */
class SentinelRegistrationTest extends IntegrationTestCase
{
    public function test_everyCheckIsRegistered(): void
    {
        require_once dirname(__DIR__) . '/Unit/Sentinel/SentinelStubs.php';
        SentinelStubs::load();
        $checks = ['another plugin\'s'];
        (new FeinwerkUptimeMonitor())->registerSentinelChecks($checks);

        $this->assertSame('another plugin\'s', array_shift($checks), 'others stay');
        $this->assertSame(['U01', 'U02', 'U03', 'U04', 'U05'], array_map(static fn($check): string => $check->getId(), $checks));
    }
}
