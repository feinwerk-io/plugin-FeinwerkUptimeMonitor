<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkUptimeMonitor\Check;

/**
 * What the prober got back for one target. `status` is null when no HTTP answer arrived; `error` is one of the
 * transport errors of Outcome (or null); `timings` holds `dns`, `connect`, `tls`, `ttfb` and `total` in ms; `body` is
 * at most Prober::MAX_BODY bytes (MAX_BODY_LARGE for the interface and Tag Manager containers); `capped`: the answer
 * went on past that cap, so the body ends where the prober stopped reading, not where the answer ended. `headers`: the
 * few response headers the classifier reads (Prober::KEPT_HEADERS), lower-case names, values trimmed and cut, from the
 * final answer only. `proxied`: the last hop went through Matomo's [proxy] (a name without an answer on the Matomo
 * server is then not sent, which says nothing about the target). `brokenAddress`: one of Outcome::BROKEN_ADDRESS when
 * another IP address of the host failed first and this answer came from the next. `httpsInstead`: the answer of the same
 * address with https, asked because the http address answered with a 4xx.
 */
final class ProbeResponse
{
    public function __construct(
        public readonly ?int $status,
        public readonly string $body,
        public readonly ?string $error,
        public readonly string $finalUrl,
        public readonly array $timings,
        public readonly ?string $certNotAfter,
        public readonly int $redirects,
        public readonly bool $capped = false,
        /** @var array<string, string> */
        public readonly array $headers = [],
        public readonly bool $proxied = false,
        public readonly ?string $brokenAddress = null,
        public readonly bool $httpsInstead = false
    ) {
    }

    /** The same response with what the check found out on the way to it. */
    public function found(?string $brokenAddress, bool $httpsInstead): self
    {
        return new self($this->status, $this->body, $this->error, $this->finalUrl, $this->timings, $this->certNotAfter,
            $this->redirects, $this->capped, $this->headers, $this->proxied, $brokenAddress, $httpsInstead);
    }
}
