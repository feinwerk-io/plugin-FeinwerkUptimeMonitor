<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkUptimeMonitor\Input;

/**
 * The rule of the setting "Tracker address" (no Matomo code, unit-tested): http or https with a host, no user name or
 * password (the address check refuses those, so the tracker would never be checkable), no query string or fragment
 * (matomo.php and matomo.js are added to it), no spaces. Empty: the setting is not used.
 */
final class TrackerBase
{
    public static function isValid(string $value): bool
    {
        $value = trim($value);
        if ($value === '') {
            return true;
        }
        if (!preg_match('~^https?://[^/\s]+(/\S*)?$~i', $value) || preg_match('~[?#]~', $value)) {
            return false;
        }
        $parts = parse_url($value);

        return is_array($parts) && !empty($parts['host']) && !isset($parts['user']) && !isset($parts['pass']);
    }
}
