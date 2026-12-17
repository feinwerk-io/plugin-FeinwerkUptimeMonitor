<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkUptimeMonitor\Tracker;

/**
 * Whether the plugin QueuedTracking puts tracking requests into its queue: then they are processed later, and the time a
 * request takes is no processing time. It queues only while it is activated and its setting queueEnabled is on (off by
 * default), and not for a request that sends queuedtracking=0.
 */
final class QueueState
{
    /**
     * @param bool $activated whether the plugin QueuedTracking is activated
     * @param \Closure(): bool|null $queueEnabled reads its setting queueEnabled (null: the plugin's classes are missing)
     * @param mixed $requestFlag the request's queuedtracking parameter (null when it has none)
     */
    public static function queues(bool $activated, ?\Closure $queueEnabled, $requestFlag = null): bool
    {
        // a value that is no single value (queuedtracking[]=0) is no bypass, as for QueuedTracking itself
        // as QueuedTracking reads it (an integer): '0', '00' or ' 0' bypass its queue, a list never
        $bypass = is_scalar($requestFlag) && is_numeric(trim((string) $requestFlag)) && (int) trim((string) $requestFlag) === 0;
        if (!$activated || $queueEnabled === null || $bypass) {
            return false;
        }
        try {
            return $queueEnabled() === true;
        } catch (\Throwable $e) {
            return false;
        }
    }

    /**
     * The same for this Matomo, reading QueuedTracking's own settings (it reads them in each tracking request too, so
     * the value is in memory there).
     *
     * @param mixed $requestFlag
     */
    public static function inThisMatomo($requestFlag = null): bool
    {
        try {
            $activated = \Piwik\Plugin\Manager::getInstance()->isPluginActivated('QueuedTracking');
        } catch (\Throwable $e) {
            return false;
        }
        $factory = 'Piwik\Plugins\QueuedTracking\Queue\Factory';
        $read = $activated && class_exists($factory)
            ? static fn(): bool => (bool) $factory::getSettings()->queueEnabled->getValue()
            : null;

        return self::queues($activated, $read, $requestFlag);
    }
}
