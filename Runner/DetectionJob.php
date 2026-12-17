<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkUptimeMonitor\Runner;

use Piwik\Option;
use Piwik\Plugins\FeinwerkUptimeMonitor\Check\Kind;
use Piwik\Plugins\FeinwerkUptimeMonitor\Store\TargetStore;
use Piwik\Plugins\FeinwerkUptimeMonitor\Targets\AdoptionPolicy;
use Piwik\Plugins\FeinwerkUptimeMonitor\Targets\DetectedTargets;
use Piwik\Plugins\FeinwerkUptimeMonitor\Targets\Detector;

/**
 * Once a day: what the websites' HTML says about the tracker, a tracking proxy and containers. Uses the bodies of that
 * run's website checks, so it costs no extra request. Found URLs on Matomo's host or the website's own hosts are
 * adopted (never over a URL set by hand); anything else is stored as a suggestion.
 */
final class DetectionJob
{
    /** days a found target may be missing from its website's page before it is no longer checked */
    public const NOT_FOUND_DAYS = 14;

    public const OPTION_SUGGESTIONS = 'fw_uptimemonitor_suggestions';

    public function __construct(private TargetStore $targets, private Detector $detector = new Detector())
    {
    }

    /**
     * Reads one page as the runner gets it (keeps only the findings, not the body).
     */
    public function read(string $body, string $url): DetectedTargets
    {
        return $this->detector->detect($body, $url);
    }

    /**
     * What the pages show, without writing: candidates to adopt and to suggest.
     *
     * @param array<int, array{url: string, found: DetectedTargets}> $pages by idSite: the main URL and what it showed
     * @param array<int, string[]> $siteHosts by idSite: hosts of the main and alias URLs
     * @return array{adopt: list<array{idSite: int, key: string, kind: string, url: string, extra: array}>, suggested: array<int, list<array>>,
     *         seen: int[]} seen: ids of found targets that are checked already (apply() keeps the day of their last find)
     */
    public function plan(array $pages, string $matomoHost, array $siteHosts): array
    {
        $byKey = [];
        foreach ($this->targets->all() as $target) {
            $byKey[$target->idSite . '|' . $target->key] = $target;
        }
        $current = [];
        foreach ($this->targets->current() as $target) {
            $current[$target->id] = true;
        }
        $adopt = [];
        $suggested = [];
        $seen = [];
        foreach ($pages as $idSite => $page) {
            $found = $page['found'];
            $hosts = $siteHosts[$idSite] ?? [strtolower((string) parse_url($page['url'], PHP_URL_HOST))];
            foreach ($this->candidates($found, $matomoHost, $hosts, $idSite) as $candidate) {
                // Matomo's own addresses are never changed by a website's HTML: a suggestion for super users only
                if ($candidate['idSite'] === 0
                    || AdoptionPolicy::decide($candidate['url'], $matomoHost, $hosts) !== AdoptionPolicy::ADOPT
                ) {
                    $suggested[$idSite][] = $candidate;
                    continue;
                }
                $known = $byKey[$candidate['idSite'] . '|' . $candidate['key']] ?? null;
                $checked = $known !== null && isset($current[$known->id]);
                if ($checked && ($known->urlSource === TargetStore::SOURCE_MANUAL || $known->url === $candidate['url'])) {
                    $seen[] = $known->id;
                    continue;
                }
                // a container that is not live in this Matomo has no revision to compare
                if ($candidate['kind'] === Kind::CONTAINER && $known === null) {
                    $suggested[$idSite][] = $candidate;
                    continue;
                }
                // found again after it was no longer checked: checked again, with its history
                $adopt[] = $candidate + ['extra' => ['seenAt' => self::today()] + ($known->extra ?? ['matomoHost' => $matomoHost])];
            }
        }

        return ['adopt' => $adopt, 'suggested' => $suggested, 'seen' => $seen];
    }

    /**
     * Adopts the planned URLs and stores the suggestions of the websites in the plan (other websites' suggestions stay).
     *
     * @param array{adopt: list<array>, suggested: array<int, list<array>>} $plan
     * @param int[] $idSites the websites the plan looked at
     */
    public function apply(array $plan, array $idSites): void
    {
        foreach ($plan['adopt'] as $candidate) {
            $this->targets->setUrl($candidate['idSite'], $candidate['key'], $candidate['kind'], $candidate['url'],
                TargetStore::SOURCE_DETECTED, $candidate['extra']);
        }
        $this->ageFound($plan['seen'] ?? [], $idSites);
        $stored = json_decode((string) Option::get(self::OPTION_SUGGESTIONS), true);
        $stored = is_array($stored) ? $stored : [];
        foreach ($idSites as $idSite) {
            unset($stored[$idSite]);
            if (!empty($plan['suggested'][$idSite])) {
                $stored[$idSite] = $plan['suggested'][$idSite];
            }
        }
        $encoded = json_encode($stored);
        if ((string) Option::get(self::OPTION_SUGGESTIONS) !== $encoded) {
            Option::set(self::OPTION_SUGGESTIONS, $encoded);
        }
    }

    /**
     * Keeps the day each found target was last on its website's page, and stops checking one found there no more for
     * NOT_FOUND_DAYS calendar days (retired: its history stays, found again it is checked again; a Tag Manager container
     * goes back to Matomo's own address). It decides only for websites whose page was read; targets set by hand and
     * Matomo's own are never touched. One write per target and day at most.
     *
     * @param int[] $seen ids of targets found on the pages now
     * @param int[] $idSites the websites whose page was read
     */
    private function ageFound(array $seen, array $idSites): void
    {
        $today = self::today();
        $read = array_flip($idSites);
        $seen = array_flip($seen);
        $retire = [];
        $backToMatomo = [];
        foreach ($this->targets->current() as $target) {
            if ($target->urlSource !== TargetStore::SOURCE_DETECTED || !isset($read[$target->idSite])) {
                continue;
            }
            $since = (string) ($target->extra['seenAt'] ?? '');
            if (isset($seen[$target->id]) || $since === '') {
                // found today, or detected before the day was kept: its days count from today
                if ($since !== $today) {
                    $this->targets->setExtra($target->id, ['seenAt' => $today] + $target->extra);
                }
            } elseif ($since <= gmdate('Y-m-d', (int) strtotime($today . ' UTC') - self::NOT_FOUND_DAYS * 86400)) {
                // a Tag Manager container is still Matomo's while it is published there: its entry takes Matomo's own
                // address again with the next sync of the defaults (an unpublished one is retired by the run itself)
                if ($target->kind === Kind::CONTAINER) {
                    $backToMatomo[] = $target->id;
                } else {
                    $retire[] = $target->id;
                }
            }
        }
        $this->targets->retire($retire);
        $this->targets->backToDefault($backToMatomo);
        if ($backToMatomo !== []) {
            // Matomo's address of the container comes with the next run's sync, not only with the hourly one
            Option::delete(CheckRunner::OPTION_SYNCED_INPUTS);
        }
    }

    private static function today(): string
    {
        return gmdate('Y-m-d');
    }

    /**
     * Plan and apply (the daily run).
     *
     * @return array{adopt: list<array>, suggested: array<int, list<array>>}
     */
    public function run(array $pages, string $matomoHost, array $siteHosts): array
    {
        $plan = $this->plan($pages, $matomoHost, $siteHosts);
        $this->apply($plan, array_keys($pages));

        return $plan;
    }

    /** A deleted website's suggestions go with it. */
    public static function forgetSite(int $idSite): void
    {
        $stored = self::suggestions();
        if (isset($stored[$idSite])) {
            unset($stored[$idSite]);
            Option::set(self::OPTION_SUGGESTIONS, (string) json_encode($stored));
        }
    }

    /**
     * @return array<int, list<array>> stored suggestions by idSite
     */
    public static function suggestions(): array
    {
        $stored = json_decode((string) Option::get(self::OPTION_SUGGESTIONS), true);

        return is_array($stored) ? $stored : [];
    }

    /**
     * @return list<array{idSite: int, key: string, kind: string, url: string}>
     */
    private function candidates(DetectedTargets $found, string $matomoHost, array $siteHosts, int $idSite): array
    {
        $out = $this->rawCandidates($found, $matomoHost, $siteHosts, $idSite);

        // the tracker, the JavaScript tracker and a proxy are checked with a request without parameters
        return array_values(array_filter($out, static fn(array $c): bool => !self::hasQuery($c['url'])));
    }

    public static function hasQuery(string $url): bool
    {
        return parse_url($url, PHP_URL_QUERY) !== null || parse_url($url, PHP_URL_FRAGMENT) !== null;
    }

    private function rawCandidates(DetectedTargets $found, string $matomoHost, array $siteHosts, int $idSite): array
    {
        $out = [];
        $hostOf = static fn(string $url): string => strtolower((string) parse_url($url, PHP_URL_HOST));
        if ($found->trackerUrl !== null) {
            $host = $hostOf($found->trackerUrl);
            if ($host !== $matomoHost && in_array($host, $siteHosts, true)) {
                // the tracker on the website's own host: a tracking proxy; its bare GET answers with matomo.js
                $out[] = ['idSite' => $idSite, 'key' => Kind::PROXY, 'kind' => Kind::PROXY, 'url' => $found->trackerUrl];
            } else {
                $out[] = ['idSite' => 0, 'key' => Kind::TRACKER, 'kind' => Kind::TRACKER, 'url' => $found->trackerUrl];
            }
        }
        if ($found->jsUrl !== null && $hostOf($found->jsUrl) !== '' && !in_array($hostOf($found->jsUrl), $siteHosts, true)) {
            $out[] = ['idSite' => 0, 'key' => Kind::JS, 'kind' => Kind::JS, 'url' => $found->jsUrl];
        }
        foreach ($found->containerUrls as $id => $url) {
            if ($hostOf($url) !== $matomoHost) {
                $out[] = ['idSite' => $idSite, 'key' => 'ctr:' . $id, 'kind' => Kind::CONTAINER, 'url' => $url];
            }
        }

        return $out;
    }
}
