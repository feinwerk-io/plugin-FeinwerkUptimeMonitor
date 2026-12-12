<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkUptimeMonitor\tests\Unit\Runner;

use PHPUnit\Framework\TestCase;
use Piwik\Plugins\FeinwerkUptimeMonitor\Check\Outcome;
use Piwik\Plugins\FeinwerkUptimeMonitor\Http\GuardDecision;
use Piwik\Plugins\FeinwerkUptimeMonitor\Runner\CheckRunner;

/**
 * The address whose certificate date stands for a website: never the one that does not work.
 *
 * @group FeinwerkUptimeMonitor
 */
class CertificateIpTest extends TestCase
{
    public function test_certificateIp(): void
    {
        $both = new GuardDecision(true, '192.0.2.1', null, 'a.test', 443, 'https', ['192.0.2.1', '2001:db8::1']);
        $this->assertSame('192.0.2.1', CheckRunner::certificateIp($both, null));
        $this->assertSame('192.0.2.1', CheckRunner::certificateIp($both, Outcome::HTTPS_ONLY));
        $this->assertSame('192.0.2.1', CheckRunner::certificateIp($both, Outcome::IPV6_TLS));
        $this->assertSame('2001:db8::1', CheckRunner::certificateIp($both, Outcome::IPV4_TLS));
        $this->assertSame('2001:db8::1', CheckRunner::certificateIp($both, Outcome::IPV4_CONNECT));

        $four = new GuardDecision(true, '192.0.2.1', null, 'a.test', 443, 'https', ['192.0.2.1', '192.0.2.2']);
        $this->assertNull(CheckRunner::certificateIp($four, Outcome::IPV4_TLS), 'which of the two works is not known');
        $this->assertNull(CheckRunner::certificateIp(new GuardDecision(false, null, Outcome::BLOCKED, 'a.test', 443, 'https'), null));
    }
}
