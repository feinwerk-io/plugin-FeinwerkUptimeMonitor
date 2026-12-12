<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkUptimeMonitor\tests\Unit;

use PHPUnit\Framework\TestCase;

/**
 * The primary button: Matomo's btn plus a class whose text reaches at least 4.5:1 in light and dark mode, for the
 * kit's installer page (fwci-primary) and the plugin's own screens (fwum-primary). Matomo's own btn has white text on
 * the brand colour, about 2.5:1 on Matomo 6.
 *
 * @group Plugins
 * @group FeinwerkUptimeMonitor
 */
class PrimaryButtonTest extends TestCase
{
    /** stylesheet => primary class it defines */
    private const STYLESHEETS = [
        'connectorinstaller.css' => 'fwci-primary',
        'button.css' => 'fwum-primary',
    ];

    /** The condition that guards every color-mix() (a browser without it keeps the fixed colours). */
    private const SUPPORTS = '@supports (color: color-mix(in srgb, #000 50%, #fff)) {';

    /**
     * The declarations of each block, by state: outside @supports the fixed colours every browser understands, inside
     * it light mode = the brand colour mixed with black, dark mode = the brand colour, lightened on hover, dark text.
     * A state ending in "hover" is the block of ":hover, :focus".
     */
    private const RULES = [
        'plain' => [
            'light' => ['background: #006c72;', 'color: #fff !important;'],
            'light hover' => ['background: #00565b;'],
            'focus ring' => ['outline: 2px solid var(--theme-color-focus-ring, #0969da);', 'outline-offset: 2px;'],
            'dark' => ['background: var(--theme-color-brand, #00d7e3);', 'color: #111 !important;'],
            'dark hover' => ['background: #33dfe9;'],
            'dark focus ring' => ['outline-color: #8fc0f5;'],
            'auto' => ['background: var(--theme-color-brand, #00d7e3);', 'color: #111 !important;'],
            'auto hover' => ['background: #33dfe9;'],
            'auto focus ring' => ['outline-color: #8fc0f5;'],
        ],
        'supports' => [
            'light' => ['background: color-mix(in srgb, var(--theme-color-brand, #43a047) 60%, #000);'],
            'light hover' => ['background: color-mix(in srgb, var(--theme-color-brand, #43a047) 48%, #000);'],
            'dark hover' => ['background: color-mix(in srgb, var(--theme-color-brand, #00d7e3) 80%, #fff);'],
            'auto hover' => ['background: color-mix(in srgb, var(--theme-color-brand, #00d7e3) 80%, #fff);'],
        ],
    ];

    /** Matomo's default brand colours (light, dark) of both lines, core/Plugin/ThemeStyles.php */
    private const BRANDS = ['Matomo 6' => ['#00b4be', '#00d7e3'], 'Matomo 5' => ['#43a047', '#778fd4']];

    /** @return array<string, array{string, string}> */
    public static function stylesheets(): array
    {
        $cases = [];
        foreach (self::STYLESHEETS as $file => $class) {
            $cases[$file] = [$file, $class];
        }

        return $cases;
    }

    /**
     * The rules of every mode (light, dark, "auto" with a dark system setting) and the focus ring outside the button,
     * each declaration in its own block; disabled buttons are left to Matomo's disabled colours.
     *
     * @dataProvider stylesheets
     */
    public function test_the_stylesheet_carries_every_rule_of_the_primary_button(string $file, string $class): void
    {
        $css = (string) preg_replace('#/\*.*?\*/#s', '', (string) file_get_contents(__DIR__ . '/../../stylesheets/' . $file));
        $parts = ['plain' => self::withoutSupportsBlocks($css), 'supports' => self::supportsBlocks($css)];
        // as heavy as the other rules: Matomo's input[type="submit"].btn:focus-visible would pull the ring inside
        $enabled = '.btn.' . $class . ':not(:disabled):not(.disabled):not([disabled])';
        $selectors = [
            'light' => $enabled,
            'focus ring' => $enabled . ':focus-visible',
            'dark' => '[data-theme-mode="dark"] ' . $enabled,
            'auto' => '[data-theme-mode="auto"] ' . $enabled,
            'dark focus ring' => '[data-theme-mode="dark"] ' . $enabled . ':focus-visible',
            'auto focus ring' => '[data-theme-mode="auto"] ' . $enabled . ':focus-visible',
        ];

        foreach (self::RULES as $part => $states) {
            foreach ($states as $state => $declarations) {
                $hover = substr($state, -6) === ' hover';
                $selector = $selectors[$hover ? substr($state, 0, -6) : $state];
                $body = self::block($parts[$part], $selector, $hover);
                self::assertNotNull($body, $file . ': no block for ' . $state . ' (' . $part . ')');
                foreach ($declarations as $declaration) {
                    self::assertStringContainsString($declaration, (string) $body, $file . ': ' . $state . ' (' . $part . ')');
                }
            }
            // the rules for "auto" only apply with a dark system setting
            self::assertSame(1, preg_match(
                '/@media \(prefers-color-scheme: dark\) \{\s*' . preg_quote($selectors['auto'], '/') . '/',
                $parts[$part]
            ), $file . ': auto inside the media query (' . $part . ')');
        }
    }

    /**
     * The fixed colours come before the @supports block with color-mix(): a fixed background of the same weight after
     * it would win in every browser, also in those that understand color-mix().
     *
     * @dataProvider stylesheets
     */
    public function test_the_fixed_colours_come_before_the_supports_block(string $file, string $class): void
    {
        $css = (string) preg_replace('#/\*.*?\*/#s', '', (string) file_get_contents(__DIR__ . '/../../stylesheets/' . $file));
        $ranges = self::supportsRanges($css);
        $mixFor = null;
        foreach ($ranges as [$start, $end]) {
            if (strpos(substr($css, $start, $end - $start), '.btn.' . $class) !== false) {
                $mixFor = $start;
                break;
            }
        }
        self::assertNotNull($mixFor, $file . ': a @supports block for .btn.' . $class);

        preg_match_all('/([^{}]*\.btn\.' . preg_quote($class, '/') . '[^{}]*)\{([^}]*)\}/', $css, $blocks, PREG_OFFSET_CAPTURE);
        $lastFixed = -1;
        foreach ($blocks[0] as $i => [$text, $offset]) {
            $inside = false;
            foreach ($ranges as [$start, $end]) {
                $inside = $inside || ($offset >= $start && $offset < $end);
            }
            if (!$inside && strpos($blocks[2][$i][0], 'background') !== false) {
                $lastFixed = max($lastFixed, $offset);
            }
        }
        self::assertGreaterThan(-1, $lastFixed, $file . ': fixed colours outside @supports');
        self::assertLessThan($mixFor, $lastFixed, $file . ': the last fixed background of .btn.' . $class . ' comes before the @supports block');
    }

    /**
     * Where the @supports (color: color-mix(...)) blocks are: start of the at-rule, end after its closing brace.
     *
     * @return list<array{int, int}>
     */
    private static function supportsRanges(string $css): array
    {
        $ranges = [];
        $from = 0;
        while (($start = strpos($css, self::SUPPORTS, $from)) !== false) {
            $open = $start + strlen(self::SUPPORTS) - 1;
            $depth = 0;
            $end = strlen($css);
            for ($i = $open; $i < strlen($css); $i++) {
                if ($css[$i] === '{') {
                    $depth++;
                } elseif ($css[$i] === '}' && --$depth === 0) {
                    $end = $i + 1;
                    break;
                }
            }
            $ranges[] = [$start, $end];
            $from = $end;
        }

        return $ranges;
    }

    /**
     * The declarations of the block whose selector starts a line: the selector alone, or with $hover the pair
     * "selector:hover, selector:focus". Null if there is none.
     */
    private static function block(string $css, string $selector, bool $hover): ?string
    {
        $head = $hover
            ? preg_quote($selector . ':hover', '/') . ',\s*' . preg_quote($selector . ':focus', '/')
            : preg_quote($selector, '/');
        if (!preg_match('/(?:^|\n)[ \t]*' . $head . '[ \t]*\{([^}]*)\}/', $css, $match)) {
            return null;
        }

        return $match[1];
    }

    /**
     * color-mix() only inside @supports: a declaration with var() counts as valid when the stylesheet is read, so a
     * fixed colour before it is no fallback; a browser without color-mix() would show the button without a background.
     * Holds for every stylesheet of the plugin (the fixed colours of the button: the test above).
     */
    public function test_color_mix_is_used_only_inside_supports(): void
    {
        $outside = [];
        $dir = __DIR__ . '/../../stylesheets/';
        foreach (array_merge((array) glob($dir . '*.css'), (array) glob($dir . '*.less')) as $file) {
            $css = (string) preg_replace('#/\*.*?\*/#s', '', (string) file_get_contents((string) $file));
            $plain = self::withoutSupportsBlocks($css);
            if (strpos($plain, 'color-mix(') !== false) {
                $outside[] = basename((string) $file);
            }
        }

        self::assertSame([], $outside);
    }

    /** The stylesheet without its @supports (color: color-mix(...)) blocks, nested blocks included. */
    private static function withoutSupportsBlocks(string $css): string
    {
        return self::splitSupports($css)[0];
    }

    /** The inside of the stylesheet's @supports (color: color-mix(...)) blocks, one after the other. */
    private static function supportsBlocks(string $css): string
    {
        return self::splitSupports($css)[1];
    }

    /** @return array{string, string} the stylesheet outside and inside its @supports (color: color-mix(...)) blocks */
    private static function splitSupports(string $css): array
    {
        $inside = '';
        while (($start = strpos($css, self::SUPPORTS)) !== false) {
            $open = $start + strlen(self::SUPPORTS) - 1;
            $depth = 0;
            $end = strlen($css) - 1;
            for ($i = $open; $i < strlen($css); $i++) {
                if ($css[$i] === '{') {
                    $depth++;
                } elseif ($css[$i] === '}' && --$depth === 0) {
                    $end = $i;
                    break;
                }
            }
            $inside .= substr($css, $open + 1, $end - $open - 1) . "\n";
            $css = substr($css, 0, $start) . substr($css, $end + 1);
        }

        return [$css, $inside];
    }

    /** The text of the button reaches 4.5:1 with the default brand colour of Matomo 5 and 6 in every state. */
    public function test_the_text_reaches_four_and_a_half_to_one(): void
    {
        $ratios = [];
        foreach (self::BRANDS as $line => [$light, $dark]) {
            $ratios[$line . ' light'] = self::contrast(self::mix($light, 60, '#000'), '#fff');
            $ratios[$line . ' light hover'] = self::contrast(self::mix($light, 48, '#000'), '#fff');
            $ratios[$line . ' dark'] = self::contrast($dark, '#111');
            $ratios[$line . ' dark hover'] = self::contrast(self::mix($dark, 80, '#fff'), '#111');
        }
        // the focus ring against the page (held to 4.5:1 here too, more than the 3:1 a ring needs); Matomo 6's dark
        // page is #23272b
        $ratios['focus ring light'] = self::contrast('#0969da', '#fff');
        $ratios['focus ring dark'] = self::contrast('#8fc0f5', '#23272b');
        // the fixed colours for browsers without color-mix()
        $ratios['fallback light'] = self::contrast('#006c72', '#fff');
        $ratios['fallback light hover'] = self::contrast('#00565b', '#fff');
        $ratios['fallback dark hover'] = self::contrast('#33dfe9', '#111');

        self::assertSame([], array_keys(array_filter($ratios, static function (float $ratio): bool {
            return $ratio < 4.5;
        })));
    }

    /**
     * Every filled Matomo button (btn without btn-outline, btn-flat or btn-link) in the templates is a primary button.
     */
    public function test_filled_buttons_in_the_templates_are_primary_buttons(): void
    {
        $plain = [];
        foreach ((array) glob(__DIR__ . '/../../templates/*.twig') as $file) {
            preg_match_all('/class="([^"]*)"/', (string) file_get_contents((string) $file), $attributes);
            foreach ($attributes[1] as $attribute) {
                $classes = preg_split('/\s+/', trim($attribute)) ?: [];
                $allowed = array_merge(['btn-outline', 'btn-flat', 'btn-link'], array_values(self::STYLESHEETS));
                if (in_array('btn', $classes, true) && array_intersect($classes, $allowed) === []) {
                    $plain[] = basename((string) $file) . ': ' . $attribute;
                }
            }
        }

        self::assertSame([], $plain);
    }

    /** color-mix(in srgb, $a $percent%, $b) */
    private static function mix(string $a, int $percent, string $b): string
    {
        $x = self::rgb($a);
        $y = self::rgb($b);
        $mixed = [];
        foreach ($x as $i => $channel) {
            $mixed[] = (int) round($channel * $percent / 100 + $y[$i] * (100 - $percent) / 100);
        }

        return vsprintf('#%02x%02x%02x', $mixed);
    }

    /** @return int[] */
    private static function rgb(string $hex): array
    {
        $hex = ltrim($hex, '#');
        if (strlen($hex) === 3) {
            $hex = $hex[0] . $hex[0] . $hex[1] . $hex[1] . $hex[2] . $hex[2];
        }

        return array_map('hexdec', str_split($hex, 2));
    }

    /** WCAG contrast ratio of two colours */
    private static function contrast(string $a, string $b): float
    {
        $luminance = static function (string $hex): float {
            $channels = array_map(static function (int $value): float {
                $c = $value / 255;

                return $c <= 0.04045 ? $c / 12.92 : (($c + 0.055) / 1.055) ** 2.4;
            }, self::rgb($hex));

            return 0.2126 * $channels[0] + 0.7152 * $channels[1] + 0.0722 * $channels[2];
        };
        $high = max($luminance($a), $luminance($b));
        $low = min($luminance($a), $luminance($b));

        return ($high + 0.05) / ($low + 0.05);
    }
}
