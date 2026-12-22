<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkUptimeMonitor\Targets;

use Piwik\Common;
use Piwik\Option;
use Piwik\Plugins\FeinwerkUptimeMonitor\Check\Kind;
use Piwik\Plugins\FeinwerkUptimeMonitor\SystemSettings;
use Piwik\Plugins\SitesManager\Model as SitesModel;
use Piwik\SettingsPiwik;

/**
 * The default targets: Matomo's interface, tracker endpoint and JavaScript tracker (idSite 0), each website's main URL
 * and its live Tag Manager containers. Two queries for all websites (sites, containers).
 */
final class DefaultTargets
{
    /** Website types that have a URL to check (mobile apps have none). */
    private const SITE_TYPES = ['website', 'intranet'];

    /** where one of Matomo's own addresses comes from (instanceUrls()): the setting "Tracker address" */
    public const FROM_SETTING = 'setting';
    /** ... or Matomo's own address */
    public const FROM_MATOMO = 'matomo';

    public function __construct(
        private string $trackerBaseUrl = '',
        private string $loginHost = '',
        private ?ContainerSource $containers = null,
        private ?\Closure $piwikUrl = null,
        private ?\Closure $sites = null,
        private ?\Closure $loginPlugin = null
    ) {
    }

    /**
     * The defaults as the check runs make them: from the settings "Tracker address" and "Login host for single
     * sign-on". getTargets names what a reset checks with the same object, so the two cannot differ.
     */
    public static function fromSettings(SystemSettings $settings): self
    {
        return new self((string) $settings->trackerBaseUrl->getValue(), (string) $settings->loginHost->getValue());
    }

    /** The container source of these defaults (live revisions are read from it on every run). */
    public function containers(): ContainerSource
    {
        return $this->containers ??= new ContainerSource();
    }

    /**
     * The interface address: Matomo's login page, which shows its form to everyone who is not logged in, also where
     * anonymous users may view websites (index.php then forwards to a dashboard). With a single sign-on plugin in place
     * of Matomo's Login, index.php, which hands over to that plugin.
     */
    private function interfacePath(): string
    {
        try {
            $plugin = $this->loginPlugin !== null ? ($this->loginPlugin)() : \Piwik\Piwik::getLoginPluginName();
        } catch (\Throwable $e) {
            $plugin = '';
        }

        return $plugin === 'Login' ? 'index.php?module=Login' : 'index.php';
    }

    /**
     * A short key of the settings Matomo's own targets are made of: the login plugin, "Tracker address" and "Login host
     * for single sign-on". A run whose key differs from the last sync's syncs at once, so a saved setting counts from
     * the next check on. Matomo's own address is not part of it: Matomo stores the one of the latest request with another
     * trusted host, so it can go back and forth; it comes with the hourly sync like websites and containers.
     */
    public function inputs(): string
    {
        return sha1((string) json_encode([$this->interfacePath(), $this->trackerBase(), $this->normalizedLoginHost()]));
    }

    /**
     * Matomo's own three addresses as the defaults have them, and where each comes from: the setting "Tracker address"
     * (tracker and js while it is set) or Matomo's own address. What one of them set by hand checks again after a reset,
     * from the next run on. No query (specs() adds the websites and their containers).
     *
     * @return array<string, array{url: string, from: string}> by kind ui, tracker, js; from: setting|matomo
     */
    public function instanceUrls(): array
    {
        $matomo = $this->matomoUrl();
        $setting = $this->trackerBase();
        $tracker = $setting ?? $matomo;
        $from = $setting !== null ? self::FROM_SETTING : self::FROM_MATOMO;

        return [
            Kind::UI => ['url' => $matomo . $this->interfacePath(), 'from' => self::FROM_MATOMO],
            Kind::TRACKER => ['url' => $tracker . 'matomo.php', 'from' => $from],
            Kind::JS => ['url' => $tracker . 'matomo.js', 'from' => $from],
        ];
    }

    /**
     * @return list<array{idSite: int, key: string, kind: string, url: string, extra: array}>
     */
    public function specs(): array
    {
        $matomo = $this->matomoUrl();
        $matomoHost = strtolower((string) parse_url($matomo, PHP_URL_HOST));
        $base = ['matomoHost' => $matomoHost];
        if ($this->normalizedLoginHost() !== '') {
            $base['loginHost'] = $this->normalizedLoginHost();
        }

        // Matomo's own addresses: the ones a reset names (getTargets resetUrl)
        $specs = [];
        foreach ($this->instanceUrls() as $kind => $address) {
            $specs[] = ['idSite' => 0, 'key' => $kind, 'kind' => $kind, 'url' => $address['url'], 'extra' => $base];
        }

        $siteIds = [];
        foreach ($this->sites() as $site) {
            // Matomo stores the address escaped as HTML ("&" as "&amp;"): checked as typed, the key from the stored
            // value as before, so the history stays
            $stored = trim((string) ($site['main_url'] ?? ''));
            $url = Common::unsanitizeInputValue($stored);
            if (!self::hasAddress((string) ($site['type'] ?? 'website'), $url)) {
                continue;
            }
            $idSite = (int) $site['idsite'];
            $siteIds[$idSite] = true;
            // marked as the website's main page: when Matomo's address of the website changes, the target keeps its key
            // and history (TargetStore::syncDefaults()), and the detection reads it (TargetStore::mainKeys())
            $specs[] = ['idSite' => $idSite, 'key' => self::webKey($stored), 'kind' => Kind::WEB, 'url' => $url, 'extra' => $base + ['main' => true]];
        }

        $containers = $this->containers();
        foreach ($containers->liveContainers() as $container) {
            if (!isset($siteIds[$container['idsite']])) {
                continue;
            }
            $specs[] = [
                'idSite' => $container['idsite'],
                'key' => 'ctr:' . $container['idcontainer'],
                'kind' => Kind::CONTAINER,
                'url' => $matomo . $containers->path($container['idcontainer']),
                'extra' => $base + ['idContainer' => $container['idcontainer'], 'revision' => $container['revision']],
            ];
        }

        return $specs;
    }

    /**
     * Whether a website of this type with this address gets a check target: a website or intranet with an http address,
     * never a mobile app. (Its admin can still add an address by hand.)
     */
    public static function hasAddress(string $type, string $url): bool
    {
        return in_array($type, self::SITE_TYPES, true) && (bool) preg_match('~^https?://~i', $url);
    }

    /**
     * The key of each website's main page target, from the address Matomo stores: it stays when the address is changed
     * by hand (the https hint, the pencil), so the detection reads that page whatever the address's source.
     *
     * @return array<int, string> key by idSite
     */
    public function mainKeys(): array
    {
        $keys = [];
        foreach ($this->sites() as $site) {
            $stored = trim((string) ($site['main_url'] ?? ''));
            if ($stored !== '') {
                $keys[(int) $site['idsite']] = self::webKey($stored);
            }
        }

        return $keys;
    }

    /**
     * Target key of a website URL: short, stable, never the URL itself (Sentinel subjects are 64 characters at most).
     */
    public static function webKey(string $url): string
    {
        // a trailing slash or upper case letters in the main URL must not make a new target with an empty history
        return 'web:' . substr(sha1(rtrim(strtolower(trim($url)), '/')), 0, 8);
    }

    /** the setting "Tracker address" with one slash at the end, null when empty (the tracker is Matomo's) */
    private function trackerBase(): ?string
    {
        return trim($this->trackerBaseUrl) !== '' ? rtrim(trim($this->trackerBaseUrl), '/') . '/' : null;
    }

    private function normalizedLoginHost(): string
    {
        return strtolower(trim($this->loginHost));
    }

    private function matomoUrl(): string
    {
        // the address Matomo has stored for itself, as every console run gets it: inside a web request getPiwikUrl() is that
        // request's own address, which may be an internal or local one
        $url = $this->piwikUrl !== null ? ($this->piwikUrl)()
            : (Option::get(SettingsPiwik::OPTION_PIWIK_URL) ?: SettingsPiwik::getPiwikUrl());

        return rtrim((string) $url, '/') . '/';
    }

    private function sites(): array
    {
        return $this->sites !== null ? ($this->sites)() : (new SitesModel())->getAllSites();
    }
}
