<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkUptimeMonitor\Http;

/**
 * Decides whether the prober may request a URL and which address it connects to. Implemented by AddressGuard.
 *
 * One way to decide for every request, direct or through Matomo's [proxy]: the host is resolved here and every address
 * checked, and the prober connects only to the addresses returned, through a proxy with a tunnel (CONNECT) to one of
 * them. A proxy never gets a name to resolve on its own.
 */
interface UrlGuard
{
    /**
     * Resolves the host and checks every address.
     *
     * @param bool $instanceTarget one of Matomo's own addresses (set by super users): may be the server's loopback
     *                             when private addresses are allowed
     */
    public function check(string $url, bool $instanceTarget = false): GuardDecision;
}
