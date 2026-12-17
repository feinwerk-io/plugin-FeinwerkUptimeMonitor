<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkUptimeMonitor\Store;

use Piwik\Db;

/**
 * Deletes old rows in chunks: raw checks after 14 days, hours after 90, days and closed incidents after 400, tracker
 * samples after 2.
 */
final class Retention
{
    /** days the hour rows are kept */
    public const HOUR_DAYS = 90;
    /** days the samples of the processing time are kept */
    public const SAMPLE_DAYS = 2;

    public const RULES = [
        [Schema::CHECK, 'checked_at', 14, ''],
        [Schema::SAMPLE, 'sampled_at', self::SAMPLE_DAYS, ''],
        [Schema::HOUR, 'hour', self::HOUR_DAYS, ''],
        [Schema::DAY, 'day', 400, ''],
        [Schema::INCIDENT, 'ended_at', 400, ' AND ended_at IS NOT NULL'],
    ];

    /**
     * One chunk of tracker samples older than $before (UTC), at the start of every full run: they grow with the
     * tracking, and a run that stops before its end (where run() deletes the rest) would leave them growing.
     *
     * @return int rows deleted
     */
    public function pruneSamples(string $before, int $chunk = 5000): int
    {
        return Db::query('DELETE FROM ' . Schema::table(Schema::SAMPLE) . ' WHERE `sampled_at` < ? LIMIT ' . (int) $chunk, [$before])
            ->rowCount();
    }

    /**
     * @return int rows deleted
     */
    public function run(\DateTimeImmutable $now, int $chunk = 5000): int
    {
        $deleted = 0;
        foreach (self::RULES as [$table, $column, $days, $extra]) {
            $before = $now->modify('-' . $days . ' days')->format('Y-m-d H:i:s');
            do {
                $result = Db::query(
                    'DELETE FROM ' . Schema::table($table) . " WHERE `$column` < ?" . $extra . ' LIMIT ' . (int) $chunk,
                    [$before]
                );
                $count = $result->rowCount();
                $deleted += $count;
            } while ($count >= $chunk);
        }

        return $deleted;
    }
}
