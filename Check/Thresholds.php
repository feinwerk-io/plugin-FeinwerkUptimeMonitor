<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkUptimeMonitor\Check;

/**
 * Thresholds: defaults of the super user settings and the fixed critical certificate limit.
 */
final class Thresholds
{
    public const DEFAULT_SLOW_TRACKER_MS = 1000;
    /**
     * measured requests of an hour or a day from which on their median counts (the key figure, the slow hours and
     * days of the tracker row, and Sentinel's check U04)
     */
    public const SLOW_TRACKER_MIN_SAMPLES = 20;
    public const DEFAULT_CERT_WARNING_DAYS = 14;
    public const CERT_CRITICAL_DAYS = 3;

    /**
     * A time for an alert's text, made before its language is known, so without the language's digit grouping: "1200 ms",
     * from 10 seconds on in seconds with one decimal as on the screens, "24.8 s"; number and unit kept together.
     */
    public static function readableTime(int $ms): string
    {
        return $ms >= 10000 ? round($ms / 1000, 1) . "\u{a0}s" : $ms . "\u{a0}ms";
    }

    /** Whether this many measured tracking requests of an hour or a day are enough to judge their median. */
    public static function enoughSamples(int $samples): bool
    {
        return $samples >= self::SLOW_TRACKER_MIN_SAMPLES;
    }

    /** Whether a tracker time in milliseconds is above the limit "Slow tracker from (ms)": the limit itself is not. */
    public static function aboveLimit(float $ms, int $limitMs): bool
    {
        return $ms > $limitMs;
    }

    /**
     * Whether an hour's or a day's median processing time of real tracking requests counts as slow: enough measured
     * requests (enoughSamples()) and their median above the limit (aboveLimit()). The rule of the key figure's
     * warning colour (the last hour, getStatus processing.slow) and of each hour or day of the tracker row
     * (getResponseTimes slow, past ones too judged by the limit's current value). Sentinel's check U04 follows the
     * same rule and takes the tracker endpoint's checks when there are too few requests.
     */
    public static function processingSlow(int $samples, ?int $p50Ms, int $limitMs): bool
    {
        return $p50Ms !== null && self::enoughSamples($samples) && self::aboveLimit($p50Ms, $limitMs);
    }
}
