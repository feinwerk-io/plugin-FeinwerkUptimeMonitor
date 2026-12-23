<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkUptimeMonitor\Input;

use Piwik\Http\HttpCodeException;

/**
 * Bad input to an API method: Matomo answers with HTTP 400 (or the given code) and the message. An own class because
 * core's BadRequestException takes no previous exception: with it Matomo's log names the original error as well.
 */
final class BadRequest extends \Exception implements HttpCodeException
{
    public function __construct(string $message, int $code = 400, ?\Throwable $previous = null)
    {
        parent::__construct($message, $code, $previous);
    }
}
