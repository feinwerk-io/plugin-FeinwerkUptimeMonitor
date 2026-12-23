<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkUptimeMonitor\Targets;

use Piwik\Option;
use Piwik\Plugins\FeinwerkUptimeMonitor\Input\LoginHost;
use Piwik\Plugins\FeinwerkUptimeMonitor\SystemSettings;

/**
 * The other host than Matomo's the latest check of its interface that could tell ended on (ResponseClassifier::foreignHost()):
 * most likely Matomo's single sign-on. While the settings do not name it, super users are asked whether it is (current());
 * nothing is ever saved without their answer, since a hijacked or parked domain ends on another host too. Once the settings
 * name it, the interface counts as up there, and super users read through which host (inUse()), so a wrong answer stays
 * visible. The name comes from a redirect, so it is untrusted: only a host name (LoginHost::isHost()) is stored, and read
 * back.
 */
final class LoginHostSuggestion
{
    /** the host alone, as the versions before read and write it, too */
    public const OPTION = 'fw_uptimemonitor_login_host_seen';
    /** since when the checks have ended there without a break: {"host": string, "since": "Y-m-d H:i:s" in UTC} */
    public const OPTION_SINCE = 'fw_uptimemonitor_login_host_since';

    /**
     * What a check of the interface found: that host, or null for everything else. Written only on a change, with the
     * check's time, so the time stays that of the first check of the unbroken series that ended there. Not for a check that
     * could not tell (Outcome::NOT_CHECKABLE): it is no break.
     *
     * @param string $checkedAt the check's time (UTC, Y-m-d H:i:s)
     */
    public static function remember(?string $host, string $checkedAt): void
    {
        $host = $host !== null && LoginHost::isHost($host) ? strtolower($host) : '';
        if ((string) Option::get(self::OPTION) === $host) {
            return;
        }
        // never may this version leave a host without its own time: that reads as stored by 5.17.0 (since()). So the host
        // before goes first and the new one comes last, once its time is really there: Option::set() tells nobody that an
        // INSERT failed. Broken off anywhere in between there is no host, and the next check that ends there writes both
        self::forget();
        if ($host === '') {
            return;
        }
        Option::set(self::OPTION_SINCE, (string) json_encode(['host' => $host, 'since' => $checkedAt]));
        Option::clearCachedOption(self::OPTION_SINCE);
        if (self::since($host) === $checkedAt) {
            Option::set(self::OPTION, $host);
        }
    }

    /** The host first: a time without a host says nothing. */
    public static function forget(): void
    {
        Option::delete(self::OPTION);
        Option::delete(self::OPTION_SINCE);
    }

    /**
     * The time of the first check of the unbroken series that ended on this host (UTC, Y-m-d H:i:s). Null when nobody wrote
     * it down: only version 5.17.0 stored a host alone, and that value stays as it is until the checks end elsewhere.
     */
    public static function since(string $host): ?string
    {
        $stored = json_decode((string) Option::get(self::OPTION_SINCE), true);
        $since = is_array($stored) && ($stored['host'] ?? null) === $host ? ($stored['since'] ?? null) : null;

        return is_string($since) && preg_match('/^\d{4}-\d\d-\d\d \d\d:\d\d:\d\d$/D', $since) ? $since : null;
    }

    public static function seen(): ?string
    {
        $host = (string) Option::get(self::OPTION);

        return LoginHost::isHost($host) ? $host : null;
    }

    /**
     * The host to ask about: null without one, and for the host the settings name already (saved, not checked again yet).
     * The callers ask for super users only, while the interface's latest result still says what this host explains.
     */
    public static function current(): ?string
    {
        $host = self::seen();
        if ($host === null) {
            return null;
        }

        return self::setting() === $host ? null : $host;
    }

    /**
     * The login host of the settings when the latest check of the interface that could tell ended there, else null. The
     * callers ask for super users only, while the interface's latest result is up; while it is down with unexpected content
     * that check did not use the setting yet, or it would be up, and the next one does.
     */
    public static function inUse(): ?string
    {
        $host = self::seen();

        return $host !== null && self::setting() === $host ? $host : null;
    }

    /** The login host of the settings in the form the remembered host has: lower case, without the dot at the end; '' for none. */
    public static function setting(): string
    {
        return rtrim(strtolower(trim((string) (new SystemSettings())->loginHost->getValue())), '.');
    }
}
