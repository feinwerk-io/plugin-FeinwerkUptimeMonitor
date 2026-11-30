<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkUptimeMonitor\Check;

/**
 * What the checks take off the ends of a text (a body, a header, a host). PHP 8.6 adds the form feed to what trim(),
 * ltrim() and rtrim() take off by themselves, and the outcome of a check must not depend on the PHP version: every call
 * in Check/ and Http/ names its characters, these or fewer.
 */
final class Whitespace
{
    /** trim()'s own characters up to PHP 8.5; the probe service counts the same ones as blank */
    public const TRIM = " \t\n\r\0\x0B";
}
