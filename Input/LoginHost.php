<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkUptimeMonitor\Input;

/**
 * The rule of the login host for single sign-on (no Matomo code, unit-tested), one for the setting, API.setLoginHost and a
 * host remembered from a check: a host name in ASCII, letters, digits, dots and hyphens, without scheme, port, path or user
 * name. So it is safe as text everywhere it is shown or sent.
 */
final class LoginHost
{
    /** the accepted form, named in errors */
    public const FORM = 'a host name such as login.example.com, without https://, port or path';

    public static function isHost(string $value): bool
    {
        // D: no line break at the end either
        return strlen($value) <= 253 && (bool) preg_match('/^(?=.*[a-z0-9])[a-z0-9.-]+$/iD', $value);
    }

    /** The setting's value: a host name, or empty when Matomo has no single sign-on. */
    public static function isValidSetting(string $value): bool
    {
        $value = trim($value);

        return $value === '' || self::isHost($value);
    }
}
