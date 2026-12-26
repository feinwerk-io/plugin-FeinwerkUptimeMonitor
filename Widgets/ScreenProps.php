<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkUptimeMonitor\Widgets;

use Piwik\Common;
use Piwik\Container\StaticContainer;
use Piwik\Piwik;
use Piwik\Plugin\Manager;
use Piwik\Plugins\FeinwerkUptimeMonitor\Check\Outcome;
use Piwik\Plugins\FeinwerkUptimeMonitor\External\ExternalResults;
use Piwik\Plugins\FeinwerkUptimeMonitor\Feedback\PluginFeedback;
use Piwik\Plugins\FeinwerkUptimeMonitor\Promo\ProLink;
use Piwik\Plugins\FeinwerkUptimeMonitor\Promo\PromoLine;
use Piwik\Plugins\FeinwerkUptimeMonitor\Report\NoteAccess;
use Piwik\Plugins\FeinwerkUptimeMonitor\Report\UptimeReport;
use Piwik\Plugins\FeinwerkUptimeMonitor\Runner\CheckRunner;
use Piwik\Plugins\FeinwerkUptimeMonitor\Runner\Freshness;
use Piwik\Plugins\FeinwerkUptimeMonitor\Runner\InternetAccess;
use Piwik\Plugins\FeinwerkUptimeMonitor\Sentinel\SentinelVersion;
use Piwik\Plugins\FeinwerkUptimeMonitor\Store\StateStore;
use Piwik\Plugins\FeinwerkUptimeMonitor\SystemSettings;
use Piwik\Plugins\FeinwerkUptimeMonitor\Targets\DefaultTargets;
use Piwik\Translation\Translator;

/**
 * What the Vue screens get from the server: the website, the user's rights, the page language, whether QueuedTracking
 * and Feinwerk Sentinel are active, and whether results checked from outside come in. Data comes from the plugin's API.
 */
final class ScreenProps
{
    /**
     * @param string $variant page|matomo|site|admin
     */
    public static function for(int $idSite, string $variant): array
    {
        $embedded = Piwik::getModule() === 'Widgetize' || Common::getRequestVar('disableLink', 0, 'int') === 1;
        // the uptime page itself can be put on a dashboard too: there it is a widget (card, no feedback row)
        $onDashboard = Common::getRequestVar('widget', 0, 'int') === 1;
        $ownPage = $variant === 'page' && !$embedded && !$onDashboard;
        $sentinelActive = self::active('FeinwerkSentinel');
        $proUrl = $ownPage || $variant === 'admin' ? self::proUrl() : null;
        $sources = ExternalResults::sources();

        return [
            'idSite' => $idSite,
            'siteName' => self::siteName($idSite),
            // times on the screens follow the website's timezone; Matomo's names, also "UTC+2"
            'timezone' => self::timezone($idSite),
            // the admin page's status rows: whether a system cron runs the checks, and how often; the page's cron hint
            // under the answer: super users on the page itself only
            'cron' => $variant === 'admin' || ($ownPage && Piwik::hasUserSuperUserAccess()) ? self::cron() : null,
            // the admin page: the PHP functions the latest check run missed, the reason for its "not checkable"
            'disabledPhpFunctions' => $variant === 'admin' ? self::disabledPhpFunctions() : null,
            // the admin page: those functions are missing because PHP's curl extension is not installed
            'curlMissing' => $variant === 'admin' ? self::curlMissing() : null,
            // the admin page: how the checks are sent, a neutral line unless curl_multi
            'transport' => $variant === 'admin' ? self::transport() : null,
            // Matomo's internet features are off without the opt-in: no check goes out, every screen says why
            'internetOff' => self::internetOff(),
            // the admin page: Matomo's own addresses answer only after the redirect to https
            'httpsRedirect' => $variant === 'admin' ? self::httpsRedirect() : null,
            'variant' => $variant,
            // the page as a dashboard widget or an embed: Matomo's widget frame has no padding of its own
            'inWidget' => $variant === 'page' && ($onDashboard || $embedded),
            'isSuperUser' => Piwik::hasUserSuperUserAccess(),
            // whether getStatus gives this user the notes of the website's addresses and of Matomo's own (NoteAccess): without
            // them a missing note says nothing, so the screens guess no reason
            'notes' => ['site' => $idSite > 0 && NoteAccess::shown($idSite), 'matomo' => NoteAccess::shown(0)],
            'isAdmin' => $idSite > 0 && Piwik::isUserHasAdminAccess($idSite),
            // anonymous visitors of a public dashboard see the website only, not Matomo's own health
            'isAnonymous' => Piwik::isUserIsAnonymous(),
            'language' => self::textLanguage(),
            'queuedTracking' => \Piwik\Plugins\FeinwerkUptimeMonitor\Tracker\QueueState::inThisMatomo(),
            // private addresses already allowed: no link "Allow private addresses", no sentence about it
            'allowPrivate' => !Piwik::isUserIsAnonymous() && self::allowPrivate(),
            // active, old (active but too old for these checks), inactive (files there, deactivated) or absent
            'sentinel' => self::sentinelState(
                $sentinelActive,
                !$sentinelActive && self::installed('FeinwerkSentinel', $variant === 'admin'),
                SentinelVersion::loaded()
            ),
            // the page and the website widget: whether a check can find an address of this website; else (an app) they say so, and
            // the page asks for no first check by itself
            'hasAddress' => !in_array($variant, ['page', 'site'], true) || self::hasAddress($idSite),
            // super users where the question about the login host shows (the page itself, the admin page): the setting is
            // fixed in config.ini.php, so the screens name the line to change and no button
            'loginHostFixed' => ($ownPage || $variant === 'admin') && self::loginHostFixed(),
            // named in the "too old" row of the admin page
            'sentinelVersion' => $variant === 'admin' ? SentinelVersion::loaded() : null,
            // the admin page (super users): where Sentinel's recipients for the whole instance are set
            'sentinelSettings' => $variant === 'admin'
                ? 'index.php?' . SentinelVersion::instanceSettingsQuery(SentinelVersion::loaded(), self::anySite()) : null,
            'embedded' => $embedded,
            // results checked from outside (another plugin, through ExternalResults): null without such a plugin
            'external' => self::external($sources, $idSite, $variant),
            // asking for the status may make that plugin fetch new results, so the page and the widgets ask for it first
            // (vue/src/api.ts outsideFirst): for everyone, also while it delivers nothing; not before it ever reached its
            // service, which named its addresses then (when that was is not known after this Matomo's clock was ahead)
            'outsideFetches' => $variant !== 'admin' && array_filter($sources, static fn(array $source): bool =>
                $source['reachedAt'] !== null || $source['firstAddresses'] !== []) !== [],
            // the feedback row: under the uptime page only, never in dashboard widgets or Widgetize embeds
            // not for anonymous viewers of a public page: their vote would be refused
            'feedback' => $ownPage && !Piwik::isUserIsAnonymous() ? self::feedback() : null,
            // the kit's tip line below it, same place
            'promo' => $ownPage ? self::promo($idSite) : null,
            // the store page of Uptime Monitor Pro for the sentence after the plugin's own limit: super users, on the page
            // itself (its outage list) and the admin page, never in a widget or embed
            'proUrl' => $proUrl,
            // its free trial where this Matomo can start one: {days, price, url: the window in Matomo where it starts}
            'proTrial' => $proUrl !== null ? ProLink::trial() : null,
            // the kit's card in every widget on a dashboard; never in Widgetize embeds
            'promoCard' => !$embedded && ($onDashboard || $variant !== 'page') && $variant !== 'admin'
                ? self::promoCard($idSite) : null,
        ];
    }

    /**
     * The tip line of the Feinwerk promotion kit (PromoLine): null for users without admin access, in embeds and when
     * promotions are switched off. A failing promotion never breaks the page.
     *
     * @return array<string, mixed>|null {id, placement, title, text, link, linkShort, url, external, note, trialDays, price,
     *         dismissDays, demo}
     */
    private static function promo(int $idSite): ?array
    {
        try {
            if ($idSite <= 0 || PromoLine::isEmbedded(Piwik::getModule(), Common::getRequestVar('disableLink', 0, 'int'))) {
                return null;
            }

            return PromoLine::current($idSite);
        } catch (\Throwable $e) {
            return null;
        }
    }

    /** ProLink::current(); null when it cannot be read, so a failing promotion never breaks the page */
    private static function proUrl(): ?string
    {
        try {
            return ProLink::current(self::language());
        } catch (\Throwable $e) {
            return null;
        }
    }

    /**
     * The plugin that adds results checked from outside, as the screens show it: active (delivering: licensed and it
     * reached its service within two hours, ExternalResults::isActive) for everyone who sees the page; registered but
     * not active (not set up yet, or stopped) only for admins of the website and super users, who get the link to its
     * settings. Null without such a plugin: the screens as before. The first active source wins, else the first one.
     * alerts: the active source sends alerts for outages itself (the admin page's alert row names it; false on the other
     * screens, which never read it). resultsAt: when its latest results arrived (null: none yet, or it does not say;
     * the admin page only, like alerts). pausedUntil: until when somebody paused its alerts (null: nobody, or it does not
     * say; the admin page only). sidesMargin: how much newer (seconds) one side's result must be than the start
     * of the other side's failure to count (Freshness::sidesMargin(), the same as getSitesOverview; vue/src/sides.ts).
     * firstAddresses: the outside service's first source addresses, which the note of a group whose addresses only its
     * second address reached names, with one copy button for all of them; only for admins of the website and super users
     * (the note goes out only to them), else empty. Also while the source is not active: the page's own requests may make
     * it deliver again.
     *
     * @param list<array{name: string, active: bool, reachedAt: ?string, settingsUrl: ?string, alerts: bool, resultsAt: ?string, firstAddresses: list<string>, pausedUntil: ?string}> $sources ExternalResults::sources()
     * @param string $variant page|matomo|site|admin
     * @return array{active: bool, name: string, reachedAt: ?string, settingsUrl: ?string, alerts: bool, resultsAt: ?string, pausedUntil: ?string, sidesMargin: int, firstAddresses: list<string>}|null
     */
    private static function external(array $sources, int $idSite, string $variant): ?array
    {
        try {
            if ($sources === []) {
                return null;
            }
            // the seam's one rule, on the sources read once
            $active = ExternalResults::activeOf($sources, time());
            $admin = Piwik::hasUserSuperUserAccess() || ($idSite > 0 && Piwik::isUserHasAdminAccess($idSite));
            if ($active === null && !$admin) {
                return null;
            }
            $source = $active ?? $sources[0];

            return [
                'active' => $active !== null,
                'name' => $source['name'],
                'reachedAt' => $source['reachedAt'],
                'settingsUrl' => $admin ? $source['settingsUrl'] : null,
                'alerts' => $variant === 'admin' && $active !== null && $active['alerts'],
                'resultsAt' => $source['resultsAt'] ?? null,
                'pausedUntil' => $variant === 'admin' ? $source['pausedUntil'] : null,
                'sidesMargin' => Freshness::sidesMargin(),
                'firstAddresses' => $admin ? $source['firstAddresses'] : [],
            ];
        } catch (\Throwable $e) {
            return null;
        }
    }

    /**
     * Whether the latest check of one of Matomo's own addresses (idSite 0, and the Tag Manager containers, whose file the
     * Matomo server serves) answered only after the redirect to the same address with https (note https_redirect):
     * Matomo is stored with http behind a proxy that handles https. False when it cannot be read.
     */
    private static function httpsRedirect(): bool
    {
        try {
            return (new StateStore())->instanceAddressHasNote(Outcome::HTTPS_REDIRECT);
        } catch (\Throwable $e) {
            return false;
        }
    }

    /** whether the checks send nothing because Matomo's internet features are off (InternetAccess); false when unknown */
    private static function internetOff(): bool
    {
        try {
            return !InternetAccess::checksAllowed();
        } catch (\Throwable $e) {
            return false;
        }
    }

    /** whether PHP's curl extension is not installed (Capabilities::curlMissing()); false when unknown */
    private static function curlMissing(): bool
    {
        try {
            return CheckRunner::capabilities()->curlMissing();
        } catch (\Throwable $e) {
            return false;
        }
    }

    /** Capabilities::transportName() of the checks, null when it cannot be read */
    private static function transport(): ?string
    {
        try {
            return CheckRunner::capabilities()->transportName();
        } catch (\Throwable $e) {
            return null;
        }
    }

    /** @return string[] CheckRunner::disabledPhpFunctions(), empty when it cannot be read */
    private static function disabledPhpFunctions(): array
    {
        try {
            return CheckRunner::disabledPhpFunctions();
        } catch (\Throwable $e) {
            return [];
        }
    }

    private static function timezone(int $idSite): string
    {
        try {
            return $idSite > 0 ? (string) \Piwik\Site::getTimezoneFor($idSite) : 'UTC';
        } catch (\Throwable $e) {
            return 'UTC';
        }
    }

    /**
     * Whether a system cron runs the checks (IntervalTracker), null when it cannot be read: the page then shows no
     * cron hint, the admin page its cron help.
     *
     * @return array{active: bool, intervalSeconds: int|null}|null
     */
    private static function cron(): ?array
    {
        try {
            return (new \Piwik\Plugins\FeinwerkUptimeMonitor\Runner\IntervalTracker())->cronState(time());
        } catch (\Throwable $e) {
            return null;
        }
    }

    /**
     * The card of the promotion kit for a widget: the tip line's message of the day as a card (PromoCard); the caller
     * asks only for widgets (the two uptime widgets, and the uptime page on a dashboard, widget=1). Null for users
     * without admin access and when promotions are off.
     *
     * @return array<string, mixed>|null
     */
    private static function promoCard(int $idSite): ?array
    {
        try {
            $place = \Piwik\Plugins\FeinwerkUptimeMonitor\Promo\PromoCard::placeFor(
                false,
                PromoLine::isEmbedded(Piwik::getModule(), Common::getRequestVar('disableLink', 0, 'int')),
                Common::getRequestVar('widget', 0, 'int') === 1
            );
            if ($idSite <= 0 || $place !== \Piwik\Plugins\FeinwerkUptimeMonitor\Promo\PromoCard::CARD) {
                return null;
            }

            return \Piwik\Plugins\FeinwerkUptimeMonitor\Promo\PromoCard::fromLine(
                PromoLine::current($idSite),
                Piwik::translate('FeinwerkUptimeMonitor_PromoCardMore'),
                [Piwik::class, 'translate']
            );
        } catch (\Throwable $e) {
            return null;
        }
    }

    /** The website's name for headings such as the panel title (idSite 0: Matomo). */
    private static function siteName(int $idSite): string
    {
        if ($idSite <= 0) {
            return 'Matomo';
        }
        try {
            return \Piwik\Common::unsanitizeInputValue((string) \Piwik\Site::getNameFor($idSite));
        } catch (\Throwable $e) {
            return '';
        }
    }

    /** The language Matomo renders this request in, e.g. "de"; admin pages leave piwik.language unset. */
    public static function language(): string
    {
        try {
            return (string) StaticContainer::get(Translator::class)->getCurrentLanguage();
        } catch (\Throwable $e) {
            return '';
        }
    }

    /**
     * The language of the screens' own texts: without a file for Matomo's language they are English, and the dates and
     * numbers beside them as well.
     */
    public static function textLanguage(): string
    {
        $language = self::language();

        return $language === '' || is_file(dirname(__DIR__) . '/lang/' . basename($language) . '.json') ? $language : 'en';
    }

    /**
     * @return array{enabled: bool, supportUrl: string, version: string}|null
     */
    private static function feedback(): ?array
    {
        try {
            return [
                'enabled' => PluginFeedback::enabled(),
                'supportUrl' => PluginFeedback::supportUrl(self::language()),
                'version' => (string) Manager::getInstance()->getLoadedPlugin(PluginFeedback::PLUGIN)->getVersion(),
            ];
        } catch (\Throwable $e) {
            return null;
        }
    }

    /**
     * Feinwerk Sentinel as the admin page names it: "active", "old" (active, but too old to run this plugin's checks
     * U01 to U05, so no alerts), "inactive" (files there, deactivated) or "absent".
     */
    public static function sentinelState(bool $active, bool $installed, ?string $version): string
    {
        if ($active) {
            return SentinelVersion::supports($version) ? 'active' : 'old';
        }

        return $installed ? 'inactive' : 'absent';
    }

    /** the website of the request, else the first one the user can see (0 without any) */
    private static function anySite(): int
    {
        try {
            $idSite = Common::getRequestVar('idSite', 0, 'int');
            if ($idSite > 0) {
                return $idSite;
            }
            $ids = \Piwik\Plugins\SitesManager\API::getInstance()->getSitesIdWithAtLeastViewAccess();

            return (int) (reset($ids) ?: 0);
        } catch (\Throwable $e) {
            return 0;
        }
    }

    /** DefaultTargets::hasAddress() of the website; true when it cannot be read */
    private static function hasAddress(int $idSite): bool
    {
        try {
            return DefaultTargets::hasAddress((string) \Piwik\Site::getTypeFor($idSite), trim((string) \Piwik\Site::getMainUrlFor($idSite)));
        } catch (\Throwable $e) {
            return true;
        }
    }

    /** whether a super user cannot save the login host because config.ini.php sets it; false for everybody else */
    private static function loginHostFixed(): bool
    {
        try {
            return Piwik::hasUserSuperUserAccess() && !(new SystemSettings())->loginHost->isWritableByCurrentUser();
        } catch (\Throwable $e) {
            return false;
        }
    }

    private static function allowPrivate(): bool
    {
        try {
            return (bool) (new SystemSettings())->allowPrivate->getValue();
        } catch (\Throwable $e) {
            return false;
        }
    }

    /**
     * Installed in Matomo, also when deactivated (its list of installed plugins); $onDisk: also files never activated,
     * which needs a read of the plugins folder (the admin page only, not every widget)
     */
    private static function installed(string $plugin, bool $onDisk): bool
    {
        try {
            $manager = Manager::getInstance();

            return $manager->isPluginInstalled($plugin) || ($onDisk && $manager->isPluginInFilesystem($plugin));
        } catch (\Throwable $e) {
            return false;
        }
    }

    private static function active(string $plugin): bool
    {
        try {
            return Manager::getInstance()->isPluginActivated($plugin);
        } catch (\Throwable $e) {
            return false;
        }
    }
}
