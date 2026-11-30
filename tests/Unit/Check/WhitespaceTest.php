<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkUptimeMonitor\tests\Unit\Check;

use PHPUnit\Framework\TestCase;
use Piwik\Plugins\FeinwerkUptimeMonitor\Check\Whitespace;

/**
 * The outcome of a check does not depend on the PHP version: PHP 8.6 adds the form feed to what trim(), ltrim() and
 * rtrim() take off by themselves, so Check/ and Http/ name their characters in every call.
 *
 * @group FeinwerkUptimeMonitor
 */
class WhitespaceTest extends TestCase
{
    /** The characters trim() takes off by itself up to PHP 8.5: byte for byte what the calls did before they named them. */
    public function test_theCharacters_areThoseOfPhp81To85(): void
    {
        $this->assertSame(" \t\n\r\0\x0B", Whitespace::TRIM);
        if (PHP_VERSION_ID < 80600) {
            for ($byte = 0; $byte < 256; $byte++) {
                $text = chr($byte) . 'x' . chr($byte);
                $this->assertSame(trim($text), trim($text, Whitespace::TRIM), "byte $byte");
            }
        }
    }

    public function test_everyTrimOfTheChecks_namesItsCharacters(): void
    {
        $calls = 0;
        foreach (['Check', 'Http'] as $directory) {
            foreach (glob(dirname(__DIR__, 3) . "/$directory/*.php") ?: [] as $file) {
                foreach (self::trimCalls((string) file_get_contents($file)) as [$line, $arguments]) {
                    $calls++;
                    $this->assertSame(2, $arguments, "$directory/" . basename($file) . ", line $line: trim() without its characters");
                }
            }
        }
        $this->assertGreaterThan(10, $calls, 'the calls were found');
    }

    public function test_trimCalls_readsTheCode(): void
    {
        $code = '<?php $a = trim($x); $b = rtrim(substr($x, 0, 3), "\r"); $c = $o->trim($x, 1); /* trim($y) */ chop(f($x, [1, 2]),);';
        $this->assertSame([[1, 1], [1, 2], [1, 1]], self::trimCalls($code));
    }

    /** @return list<array{int, int}> line and number of arguments of every call of trim(), ltrim(), rtrim() and chop() */
    private static function trimCalls(string $code): array
    {
        $tokens = array_values(array_filter(\PhpToken::tokenize($code), static fn(\PhpToken $t): bool => !$t->isIgnorable()));
        $calls = [];
        foreach ($tokens as $i => $token) {
            if (!$token->is(T_STRING) || !in_array(strtolower($token->text), ['trim', 'ltrim', 'rtrim', 'chop'], true)
                || !isset($tokens[$i + 1]) || $tokens[$i + 1]->text !== '(' || ($i > 0 && $tokens[$i - 1]->is([T_OBJECT_OPERATOR, T_DOUBLE_COLON, T_FUNCTION]))
            ) {
                continue;
            }
            $depth = 0;
            $arguments = 0;
            for ($j = $i + 1; isset($tokens[$j]); $j++) {
                if (in_array($tokens[$j]->text, ['(', '['], true)) {
                    $depth++;
                } elseif (in_array($tokens[$j]->text, [')', ']'], true)) {
                    if (--$depth === 0) {
                        break;
                    }
                } elseif ($tokens[$j]->text === ',' && $depth === 1 && $tokens[$j + 1]->text !== ')') {
                    $arguments++;
                }
            }
            $calls[] = [$token->line, $arguments + 1];
        }

        return $calls;
    }
}
