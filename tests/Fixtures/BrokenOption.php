<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkUptimeMonitor\tests\Fixtures;

use Piwik\Option;

/**
 * Matomo's options where reading one of them throws, as with a broken option table: BrokenOption::on($name), then
 * Option::setSingletonInstance(null) for Matomo's own again.
 */
final class BrokenOption extends Option
{
    public const MESSAGE = 'the option cannot be read';

    private string $broken = '';

    public function __construct()
    {
    }

    public static function on(string $name): void
    {
        $options = new self();
        $options->broken = $name;
        Option::setSingletonInstance($options);
    }

    protected function getValue($name)
    {
        if ($name === $this->broken) {
            throw new \RuntimeException(self::MESSAGE);
        }

        return parent::getValue($name);
    }
}
