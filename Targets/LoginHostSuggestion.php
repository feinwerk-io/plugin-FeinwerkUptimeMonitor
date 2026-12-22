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
 * The other host than Matomo's the latest check of its interface ended on (ResponseClassifier::foreignHost()): most likely
 * Matomo's single sign-on. While the settings do not name it, super users are asked whether it is (current()); nothing is
 * ever saved without their answer, since a hijacked or parked domain ends on another host too. Once the settings name it,
 * the interface counts as up there, and super users read through which host (inUse()), so a wrong answer stays visible. The
 * name comes from a redirect, so it is untrusted: only a host name (LoginHost::isHost()) is stored, and read back.
 */
final class LoginHostSuggestion
{
    public const OPTION = 'fw_uptimemonitor_login_host_seen';

    /** What the latest check of the interface found: that host, or null for everything else. Written only on a change. */
    public static function remember(?string $host): void
    {
        $host = $host !== null && LoginHost::isHost($host) ? strtolower($host) : '';
        if ((string) Option::get(self::OPTION) === $host) {
            return;
        }
        if ($host === '') {
            self::forget();
        } else {
            Option::set(self::OPTION, $host);
        }
    }

    public static function forget(): void
    {
        Option::delete(self::OPTION);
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
     * The login host of the settings when the latest check of the interface ended there, else null. The callers ask for
     * super users only, while that result is up.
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
