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
 * House rule on buttons (docs/ui-standards.md, section 1; Peter, 2026-12-02): one filled button per screen, every other
 * action with room is outlined (btn btn-outline), never btn-flat, which is no button to the eye. The quiet icon-only
 * buttons are exempt (Peter, 2026-12-02: "Diese Sonderstellungen sind ausgenommen").
 *
 * @group FeinwerkUptimeMonitor
 */
class ButtonsTest extends TestCase
{
    /** the filled buttons: the action of the first check, the panel that closes */
    private const FILLED = ['TargetPanel.vue' => ['btn'], 'UptimePage.vue' => ['btn']];

    /** @return array<string, string> file name => source */
    private static function sources(string $pattern): array
    {
        $out = [];
        foreach ((array) glob(dirname(__DIR__, 2) . '/' . $pattern) as $file) {
            $out[basename((string) $file)] = (string) file_get_contents((string) $file);
        }
        self::assertNotSame([], $out, $pattern);

        return $out;
    }

    /** @return string[] the static classes of the elements that are buttons by their class */
    private static function buttonClasses(string $source): array
    {
        preg_match_all('/(?<![:\w-])class="([^"]*)"/', $source, $m);

        return array_values(array_filter($m[1], static fn(string $c): bool => preg_match('/(^|\s)btn(-|\s|$)/', $c) === 1));
    }

    public function test_flatButtons_onlyForIconsAlone(): void
    {
        $icons = 0;
        foreach (self::sources('vue/src/*.vue') as $file => $source) {
            foreach (self::buttonClasses($source) as $class) {
                if (strpos($class, 'btn-flat') !== false) {
                    $this->assertSame('btn-flat fwum-icon-only', $class, "$file: a flat button with room for its words");
                    $icons++;
                }
            }
        }
        $this->assertSame(4, $icons, 'the quiet pencils and the bin stay (admin page 2, target panel 2)');
    }

    public function test_secondaryActions_areOutlined_andEachScreenHasOneFilledButtonAtMost(): void
    {
        $filled = [];
        $outlined = 0;
        foreach (self::sources('vue/src/*.vue') as $file => $source) {
            foreach (self::buttonClasses($source) as $class) {
                if (strpos($class, 'btn-flat') !== false) {
                    continue;
                }
                $names = preg_split('/\s+/', $class);
                $this->assertContains('btn', $names, "$file: Matomo's outlined button needs both classes: $class");
                if (in_array('btn-outline', $names, true)) {
                    $outlined++;
                } else {
                    $filled[$file][] = $class;
                }
            }
        }
        ksort($filled);
        $this->assertSame(self::FILLED, $filled);
        $this->assertSame(14, $outlined);
    }

    public function test_noStylesheet_styleFlatButtons(): void
    {
        foreach (self::sources('stylesheets/*.less') as $file => $source) {
            $this->assertStringNotContainsString('.btn-flat', $source, $file);
        }
    }
}
