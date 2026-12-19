<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkUptimeMonitor\Report;

use Piwik\Piwik;
use Piwik\Plugins\FeinwerkUptimeMonitor\Check\Outcome;
use Piwik\Plugins\FeinwerkUptimeMonitor\Check\Target;

/**
 * Who reads the notes of check targets (what to correct at an address, or why it cannot be checked): the people who can
 * change it. The one rule for the API (getStatus, checkNow) and the screens, which must know whether a missing note
 * means "none" or "not for this user". A website's addresses: users with admin access to the website. Matomo's own
 * addresses (Target::isInstanceAddress(): idSite 0, and the Tag Manager containers on Matomo's default address, whose
 * file the Matomo server serves): super users only, also where the target belongs to a website; except too_large, the
 * size of the container's own content, which the website's admins change in Tag Manager.
 */
final class NoteAccess
{
    /**
     * @param bool $site the user reads the notes of the website's own addresses (shown() of its idSite)
     * @param bool $instance the user reads the notes of Matomo's own addresses (shown(0))
     */
    public function __construct(private bool $site, private bool $instance)
    {
    }

    /** The rule for the targets of one website (idSite 0: Matomo's own) and the current user. */
    public static function forSite(int $idSite): self
    {
        return new self(self::shown($idSite), self::shown(0));
    }

    /**
     * A user with admin access to the website; for Matomo's own addresses (idSite 0) a super user. Everyone else,
     * anonymous viewers too, reads none; so does everyone when the access cannot be read.
     */
    public static function shown(int $idSite): bool
    {
        try {
            return $idSite === 0 ? Piwik::hasUserSuperUserAccess() : Piwik::isUserHasAdminAccess($idSite);
        } catch (\Throwable $e) {
            return false;
        }
    }

    /**
     * The note of a target's state as this user reads it: the note, or null when it is not for this user.
     */
    public function note(Target $target, ?string $note): ?string
    {
        if ($note === null) {
            return null;
        }
        $shown = $target->isInstanceAddress() && $note !== Outcome::TOO_LARGE ? $this->instance : $this->site;

        return $shown ? $note : null;
    }
}
