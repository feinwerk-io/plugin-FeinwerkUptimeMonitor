<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkUptimeMonitor\tests\Unit\Check;

use PHPUnit\Framework\TestCase;
use Piwik\Plugins\FeinwerkUptimeMonitor\Check\Thresholds;

class ThresholdsTest extends TestCase
{
    /** The one rule of the key figure's warning colour (getStatus processing.slow) and of Sentinel's check U04. */
    public function test_processingSlow_fromTwentyRequests_aboveTheLimit(): void
    {
        $this->assertTrue(Thresholds::processingSlow(20, 1001, 1000));
        $this->assertTrue(Thresholds::processingSlow(5000, 50000, 1000));
        $this->assertFalse(Thresholds::processingSlow(20, 1000, 1000), 'the limit itself is not above it');
        $this->assertFalse(Thresholds::processingSlow(19, 5000, 1000), 'fewer requests say nothing');
        $this->assertFalse(Thresholds::processingSlow(0, null, 1000), 'nothing measured');
        $this->assertFalse(Thresholds::processingSlow(40, null, 1000));
        $this->assertTrue(Thresholds::processingSlow(20, 251, 250), 'another limit');
    }

    public function test_enoughSamples_andAboveLimit(): void
    {
        $this->assertSame(20, Thresholds::SLOW_TRACKER_MIN_SAMPLES);
        $this->assertFalse(Thresholds::enoughSamples(Thresholds::SLOW_TRACKER_MIN_SAMPLES - 1));
        $this->assertTrue(Thresholds::enoughSamples(Thresholds::SLOW_TRACKER_MIN_SAMPLES));
        $this->assertTrue(Thresholds::aboveLimit(1000.5, 1000));
        $this->assertFalse(Thresholds::aboveLimit(1000, 1000));
    }
}
