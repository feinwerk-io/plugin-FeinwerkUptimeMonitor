<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkUptimeMonitor\Promo;

use Piwik\Piwik;

/**
 * Where the plugin names its limit (Matomo cannot report its own complete outage), one sentence says that Uptime Monitor Pro
 * does, with a link to its store page. For super users only, who can install it, and under the switches of all promotions
 * (PromoLine::enabled()); not once Pro is installed, also deactivated, and not in Matomo for WordPress, which cannot install
 * it. Plain text in the page: no banner, nothing to hide, nothing loaded from outside. Where this Matomo can start a free trial
 * of Pro, the sentence names it, and its link leads to the window in Matomo where the trial starts.
 */
final class ProLink
{
    public const PRODUCT = 'FeinwerkUptimeMonitorPro';
    /** the message id of the link (mtm_content) */
    public const MESSAGE = 'uptime-pro';

    /** The store page for the current user, null where the sentence is not shown. */
    public static function current(string $language): ?string
    {
        $shown = self::shownBy(Piwik::hasUserSuperUserAccess(), PromoLine::enabled(), PromoLine::isInstalled(self::PRODUCT), PromoLine::isWordPress());

        return $shown ? self::url($language) : null;
    }

    /**
     * The free trial of Pro that this Matomo can start: its days, the price beside it ('' when unknown) and the window of
     * the Feinwerk Connector where it starts (super users). Null without one, also without that connector or with one older
     * than 5.16.0: the sentence then stays as it is. Never a request, never throws.
     *
     * @param array{trialDays: string, price: string, installUrl: string}|null $offer default: TrialOffer::of()
     * @return array{days: string, price: string, url: string}|null
     */
    public static function trial(?array $offer = null): ?array
    {
        $offer = $offer ?? TrialOffer::of(self::PRODUCT);
        if ($offer['trialDays'] === '' || $offer['installUrl'] === '') {
            return null;
        }

        return ['days' => $offer['trialDays'], 'price' => $offer['price'], 'url' => $offer['installUrl']];
    }

    public static function shownBy(bool $superUser, bool $promotions, bool $installed, bool $wordpress): bool
    {
        return $superUser && $promotions && !$installed && !$wordpress;
    }

    /** The store page in the user's language (German or English) with the campaign parameters of the promotion kit. */
    public static function url(string $language): string
    {
        return 'https://plugins.feinwerk.io/' . ($language === 'de' ? 'de' : 'en') . '/plugins/' . self::PRODUCT
            . '?mtm_campaign=plugin-promo&mtm_source=' . PromoLine::PLUGIN . '&mtm_content=' . self::MESSAGE;
    }
}
