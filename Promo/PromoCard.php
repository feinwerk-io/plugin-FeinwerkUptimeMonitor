<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkUptimeMonitor\Promo;

/**
 * The kit's card in the dashboard widgets "Uptime: Matomo" and "Uptime: Website" (the kit's single-card form). The card
 * shows the tip line's message of the day: its title as the bold name, its sentence and a short link. Its id ends in
 * "-card", so hiding the card never hides the line of the same message and the other way round (localStorage
 * fwpromo:<id>:dismissed, javascripts/promocard.js). Markup in vue/src/PromoCard.vue, styles in
 * stylesheets/promocard.css. Pure.
 */
final class PromoCard
{
    /** appended to the message id: a key of its own for the card */
    public const ID_SUFFIX = '-card';

    public const LINE = 'line';
    public const CARD = 'card';

    /**
     * The dashboard's one card is a pausable place shared by all Feinwerk plugins (promocard.js, version 5): an x
     * empties the place "card" for 30 days, the closed card itself stays away 90 days. Demo mode keeps the plain hiding
     * for the browser session (0 and 0).
     */
    public const PAUSE_PLACE = 'card';
    public const PAUSE_DAYS = 30;
    public const ITEM_DAYS = 90;

    /**
     * The tip line on the uptime page (Visitors > Uptime), the card in a dashboard widget (there the promotion is
     * always the card, never the tip line). Nothing in a Widgetize embed.
     *
     * @param bool $fullBoard   the screen is the uptime page itself, not one of its widgets
     * @param bool $embedded    Widgetize (module=Widgetize or disableLink=1, PromoLine::isEmbedded())
     * @param bool $inDashboard the request loads a dashboard widget (Matomo's dashboard sends widget=1)
     * @return string|null LINE, CARD or null
     */
    public static function placeFor(bool $fullBoard, bool $embedded, bool $inDashboard): ?string
    {
        if ($embedded) {
            return null;
        }

        return $fullBoard && !$inDashboard ? self::LINE : self::CARD;
    }

    /**
     * What vue/src/PromoCard.vue shows, from the tip line's variables (PromoLine::variables()); null without a line. The
     * card of a paid plugin shows its short sentence, the line's sentence is its tooltip then (whole).
     *
     * @param array<string, mixed>|null $line
     * @param callable(string): string $translate
     * @return array{id: string, days: int, pauseDays: int, demo: bool, name: string, text: string, whole: string, link: string, url: string, external: bool, note: string, title: string, trialDays: string, price: string}|null
     */
    public static function fromLine(?array $line, string $more, callable $translate): ?array
    {
        if ($line === null) {
            return null;
        }

        // the line's sentence may end in a colon that its link finishes; the card's short link does not
        $sentence = rtrim((string) $line['text'], " \t:");
        $short = PromoLine::MESSAGES[$line['id']]['card'] ?? null;

        return [
            'id' => $line['id'] . self::ID_SUFFIX,
            // the card stays away longer than the place's pause, so after the pause another message can show
            'days' => $line['demo'] ? (int) $line['dismissDays'] : self::ITEM_DAYS,
            'pauseDays' => $line['demo'] ? 0 : self::PAUSE_DAYS,
            'demo' => (bool) $line['demo'],
            'name' => (string) $line['title'],
            'text' => $short !== null ? (string) $translate($short) : $sentence,
            'whole' => $sentence,
            // a short link: the card sits in a narrow dashboard column; the line's long link text becomes its title
            'link' => $more,
            'url' => (string) $line['url'],
            'external' => (bool) $line['external'],
            'note' => (string) $line['note'],
            'title' => (string) $line['note'] !== '' ? (string) $line['note'] : (string) $line['link'],
            // a tip on a paid plugin: its free trial and the price beside it, '' without one
            'trialDays' => (string) ($line['trialDays'] ?? ''),
            'price' => (string) ($line['price'] ?? ''),
        ];
    }
}
