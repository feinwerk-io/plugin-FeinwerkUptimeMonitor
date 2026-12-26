<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkUptimeMonitor;

use Piwik\Common;
use Piwik\Option;
use Piwik\Piwik;
use Piwik\Plugins\FeinwerkUptimeMonitor\Check\Kind;
use Piwik\Plugins\FeinwerkUptimeMonitor\Check\Target;
use Piwik\Plugins\FeinwerkUptimeMonitor\Input\BadRequest;
use Piwik\Plugins\FeinwerkUptimeMonitor\Input\InvalidParameter;
use Piwik\Plugins\FeinwerkUptimeMonitor\Input\LoginHost;
use Piwik\Plugins\FeinwerkUptimeMonitor\Input\Params;
use Piwik\Plugins\FeinwerkUptimeMonitor\Report\NoteAccess;
use Piwik\Plugins\FeinwerkUptimeMonitor\Report\UptimeReport;
use Piwik\Plugins\FeinwerkUptimeMonitor\Runner\CheckRunner;
use Piwik\Plugins\FeinwerkUptimeMonitor\Runner\CronLine;
use Piwik\Plugins\FeinwerkUptimeMonitor\Runner\DetectionJob;
use Piwik\Plugins\FeinwerkUptimeMonitor\Runner\InternetAccess;
use Piwik\Plugins\FeinwerkUptimeMonitor\Runner\IntervalTracker;
use Piwik\Plugins\FeinwerkUptimeMonitor\Runner\RunLock;
use Piwik\Plugins\FeinwerkUptimeMonitor\Runner\RunReport;
use Piwik\Plugins\FeinwerkUptimeMonitor\Runner\Runtime;
use Piwik\Plugins\FeinwerkUptimeMonitor\Store\TargetStore;
use Piwik\Plugins\FeinwerkUptimeMonitor\Targets\DefaultTargets;
use Piwik\Plugins\FeinwerkUptimeMonitor\Targets\LoginHostOutage;
use Piwik\Plugins\FeinwerkUptimeMonitor\External\ExternalResults;
use Piwik\Plugins\FeinwerkUptimeMonitor\Feedback\PluginFeedback;
use Piwik\Plugins\FeinwerkUptimeMonitor\Widgets\ScreenProps;
use Piwik\Plugin\Manager as PluginManager;
use Piwik\Site;
use Piwik\Version;
use Piwik\Plugins\SitesManager\Model as SitesModel;

/**
 * Uptime of Matomo itself (interface, tracker endpoint, JavaScript tracker) and of the tracked websites (main URL,
 * Tag Manager containers, tracking proxy), checked from the Matomo server: status, uptime with coverage, response
 * times, outages, certificate expiry and the processing time of real tracking requests, plus the check targets.
 *
 * idSite 0 stands for the Matomo instance itself. Times are ISO 8601 in UTC, durations in seconds, response times in
 * milliseconds. Time without any check is "not measured" and never counts as up: uptime is up time divided by
 * measured time, and coverage says how much of the period was measured.
 *
 * Over HTTP Matomo cuts every plain list at 100 rows ([General] API_datatable_default_limit) unless the request names
 * filter_limit (-1 = all rows), without saying so: send filter_limit=-1 to getUptime, getResponseTimes, getIncidents
 * (its own limit applies too), getCertificates, getSitesOverview and getExternalSources. The methods that return an
 * object (getStatus, getTimeline, getTargets) are never cut.
 *
 * @method static \Piwik\Plugins\FeinwerkUptimeMonitor\API getInstance()
 */
class API extends \Piwik\Plugin\API
{
    public const NOW_RATE_SECONDS = 60;
    /** how often setLoginHost tries again, a second apart, while another check run is going */
    private const LOGIN_HOST_TRIES = 10;
    /** for these seconds of waiting and the check after them */
    private const LOGIN_HOST_TIME_LIMIT = 60;
    /** the option that keeps a website's last "check now" (rate limit), followed by its idSite */
    public const OPTION_NOW_PREFIX = 'fw_uptimemonitor_now_';
    public const MAX_WEB_TARGETS = 5;
    /** the hour strip of at most this many days (a year and a leap day): one cell per day */
    public const MAX_TIMELINE_DAYS = 366;

    /**
     * Current state of every check target of a website, or of Matomo itself with idSite 0: the latest result per
     * source (checked from the Matomo server, and from outside while another plugin delivers such results, see
     * getExternalSources), the certificate expiry and, for idSite 0, the processing time of real tracking requests in
     * the last hour. The sides are given apart; Visitors > Uptime combines them as getSitesOverview counts them: down
     * when either side finds a target down, reachable when one side reaches it and none finds it down, not checkable
     * only when no side can check it (a result from outside that cannot check it counts for nothing). A target down
     * only from the Matomo server while the latest result from outside reaches it (see downFromServerOnly of
     * getSitesOverview for the rule and its limit) stays down and shows in amber as not reachable from the Matomo
     * server.
     *
     * @param int $idSite website ID, or 0 for the Matomo instance (any user with view access to a website)
     * @return array {targets: list of {targetKey: string, kind: ui|tracker|js|web|container|proxy, url: string|null
     *               (Matomo's own addresses only for super users), urlSource: default|detected|manual, enabled: bool,
     *               lastCheckedAt: ISO time|null, serverRefuses: bool (the Matomo server never checks this address: an IP
     *               address outside what the setting "Allow private addresses" allows, a website's address on the
     *               server's own loopback, or localhost and names without a dot while private addresses are not allowed;
     *               it is not checkable from this server also before its first check, when states has no local yet; a
     *               name that leads to a private address shows only with its check), states: {local?: State, external?:
     *               State} (external only while a
     *               source of getExternalSources is active and reached its service within 2 hours; older results from
     *               outside are left out), certificate: {notAfter: Y-m-d, daysLeft: int, level:
     *               ok|warning|critical|expired}|null (the server's certificate, else the one from outside under the
     *               same condition; not the server's stored date while its latest result sent nothing, note
     *               php_disabled, internet_off or needs_intl: no check confirms it)}, processing:
     *               {samples: int, p50Ms: int|null, p95Ms: int|null, maxMs: int|null, from: ISO time, to: ISO time,
     *               limitMs: int (the super users' setting "Slow tracker from (ms)"), slow: bool (p50Ms is above limitMs and
     *               at least 20 requests were measured; false with fewer. The rule of the screens' warning colour;
     *               Sentinel's check U04 uses it too, but with fewer than 20 requests it judges the median response
     *               time of the tracker endpoint's checks in the last hour instead, so U04 can fire while slow is
     *               false)}|null,
     *               disabledPhpFunctions: list of string (super users only, empty for everyone else: the PHP functions
     *               the latest check run needed and did not find, as PHP's function_exists said, e.g. ["curl_exec",
     *               "curl_multi_exec"]; hosts disable them in php.ini under disable_functions. While not empty, the
     *               targets with note php_disabled cannot be checked; empty once a run has them all),
     *               curlExtensionMissing: bool (super users only, false for everyone else: PHP's curl extension is not
     *               installed, so the curl functions are missing because of that rather than disable_functions),
     *               transport: curl_multi|curl_exec|streams|none|null (super users only, null for everyone else: how this
     *               server's PHP sends the checks. curl_multi: several side by side, the usual way; curl_exec: one after
     *               the other, where php.ini disables curl_multi_exec; streams: one after the other through PHP's own
     *               network functions, where the curl extension is missing or curl_exec and curl_multi_exec are both
     *               disabled, with the same checks (https needs PHP's openssl functions there); none: no way, every
     *               target is not checkable with note php_disabled, see disabledPhpFunctions. Read from PHP now, also
     *               while internetFeaturesOff),
     *               outsideActive: bool (true while a source of getExternalSources is active and reached its service
     *               within 2 hours, so results checked from outside count; states then has external for each address
     *               with such a result),
     *               outsideResultsAt: ISO time|null (when the latest results from outside had arrived that this answer
     *               knows, as their source says; null while outsideActive is false, before the first ones, or when the
     *               source does not say. Asking for the status can make the source fetch new results: when two answers
     *               differ here, what was asked meanwhile, such as getIncidents or getUptime, may not know the newer
     *               ones yet, so ask again),
     *               outsideLastAt: ISO time|null (while outsideActive is false: when an address of this website was last
     *               checked from outside; what was measured until then stays in getUptime, getTimeline and getIncidents,
     *               and nothing is known from there after it. Once the other plugin ended its checks, for example after its
     *               license ended: when its latest results of any website had come, which can be later than the last
     *               check. Once that plugin is gone too: the end of the latest hour in which an address of this website was
     *               measured from outside, as far as it was measured (where the checks from outside began in that very
     *               hour: its end, or now while it runs). null while outsideActive is true, and when none of these is
     *               known),
     *               internetFeaturesOff: bool (true while Matomo's [General] enable_internet_features = 0 and the opt-in
     *               [FeinwerkUptimeMonitor] checkWithInternetFeaturesOff = 1 is not set: no check goes out, no lookup, no
     *               request, and each target's next result is not checkable with note internet_off),
     *               cron: {active: bool, lastRunAt: ISO time|null, intervalSeconds: int|null, line: string}|null (super
     *               users only, null for everyone else; the same for every idSite: whether a system cron runs the checks
     *               more often than hourly, as Visitors > Uptime, Administration > Diagnostic > Uptime Monitor and the
     *               System Check say it. active: the console command feinwerkuptimemonitor:check completed at least three
     *               runs in the last two hours and the latest one within twice their spacing plus 5 minutes (always so up
     *               to a spacing of 40 minutes, never with an hour); false: the checks run at most hourly, with Matomo's
     *               scheduled tasks or a cron of about an hour. lastRunAt: when that command last completed a run for
     *               every website, from a cron or by hand (a run for one website, or one that found another run still
     *               going, does not count); null: never. intervalSeconds: the spacing of the checks in seconds while
     *               active (the median spacing of those runs, from 60 to less than 3600), null while not active (at most
     *               hourly then). line: the line to add to the cron of the Matomo server, with this Matomo's real
     *               console path, quoted for the shell and the cron where it needs it; "php" stands for the server's
     *               command line PHP),
     *               suggestedLoginHost: string|null (idSite 0 and super users only, else null: the host name on which the
     *               latest check of Matomo's interface ended with HTTP 200, when that host is neither Matomo's nor the
     *               setting "Login host for single sign-on"; the interface reads down with error content then. Usually it
     *               is Matomo's single sign-on, and setLoginHost with this host makes the interface count as reachable
     *               there. It can also be a foreign page, e.g. of a hijacked or parked domain, so ask a person who knows
     *               the sign-in page first; the plugin never saves it by itself),
     *               loginHostPending: string|null (idSite 0 and super users only, else null: the setting "Login host for
     *               single sign-on" while Matomo's interface still reads down with error content only because its latest
     *               check ended on that host before the setting named it. The next check uses the setting; checkNow with
     *               idSite 0 does it at once. null again after that check, whatever it finds),
     *               loginHostInUse: string|null (idSite 0 and super users only, else null: the setting "Login host for
     *               single sign-on" while Matomo's interface counts as up because its latest check ended there; null while
     *               Matomo's own login page answered),
     *               loginHostOutage: {idIncident: int, start: ISO time, end: ISO time}|null (idSite 0 and super users only,
     *               else null: the outage of the interface that only the missing login host explains, while
     *               clearLoginHostOutage can count it as reachable, i.e. for 24 hours after the check run that ended it or
     *               until a second such outage ends. The one that getIncidents marks with clearable true and setLoginHost
     *               names as outage)};
     *               State = {outcome: up|down|not_checkable, error: string|null (dns, connect, tls, timeout, blocked,
     *               protocol, proxy, http_status, content, redirect, maintenance, tracking_off, stale_container),
     *               note: protected|too_large|php_disabled|internet_off|needs_intl|https_redirect|https_only|ipv4_tls|
     *               ipv4_connect|ipv6_tls|ipv6_connect|source_blocked|null (local and from outside only for users with
     *               admin access to the website; for Matomo's own addresses, idSite 0 and the Tag Manager containers on
     *               Matomo's default address, only for super users, except too_large, which the website's admins read;
     *               each note goes to whoever can act on it: the website's admins change its addresses and containers,
     *               super users the Matomo server; null for everyone else, anonymous viewers
     *               too, also where a note exists. error and httpStatus stay for every viewer, so a result that sent
     *               nothing (not_checkable with error null) or a password (http_status 401 or 403) still shows as such.
     *               protected:
     *               behind a password or bot protection; too_large: a Tag Manager container larger than 4 MB, not read
     *               whole, so not checkable; php_disabled: not checkable, the server's PHP disables functions the check
     *               needs, nothing was requested, see disabledPhpFunctions; internet_off: not checkable, Matomo's
     *               internet features are off, nothing was requested, see internetFeaturesOff; needs_intl: not
     *               checkable, the address's host has characters only PHP's intl extension converts safely and the
     *               server has none, nothing was requested; error is null with these three; https_redirect: up, the
     *               address answered after one redirect to itself with https, as when Matomo's address is stored with
     *               http behind a proxy that handles https; https_only: up, a website stored with http answers there with
     *               a 4xx and works with https, so its URL in Matomo should be the https one; ipv4_tls, ipv4_connect,
     *               ipv6_tls, ipv6_connect: up, but one of the host's IPv4 or IPv6 addresses does not work, its
     *               certificate (tls) or no usable connection or answer there (connect): visitors whose device uses that
     *               address do not reach the page; named once two checks in a row found such an address. A result has at
     *               most one note: protected before https_only, then these four, then https_redirect; source_blocked, a
     *               result from outside only: up, the outside service's main address seemed blocked by the website and
     *               its second address reached it), httpStatus: int|null,
     *               responseMs: int|null, checkedAt: ISO time, stale: bool (older than two check intervals: the checks
     *               stopped; not current. From outside: older than 2 h 15 min, since such results arrive when the
     *               other plugin pulls them)}
     */
    public function getStatus($idSite)
    {
        $idSite = $this->viewableSite($idSite);
        $report = new UptimeReport();
        $outsideResultsAt = $report->outsideResultsAt(); // before the states are read
        $targets = $report->status($idSite, $idSite > 0 || Piwik::hasUserSuperUserAccess(), NoteAccess::forSite($idSite));
        // where Matomo's interface sends people to sign in: for super users only
        $ofMatomo = $idSite === 0 && Piwik::hasUserSuperUserAccess();
        $loginHosts = $ofMatomo ? $report->loginHosts($targets) : ['suggested' => null, 'pending' => null, 'inUse' => null];

        return [
            'targets' => $targets,
            'processing' => $idSite === 0 ? $report->processingLastHour() : null,
            // the server's PHP configuration: super users only
            'disabledPhpFunctions' => Piwik::hasUserSuperUserAccess() ? CheckRunner::disabledPhpFunctions() : [],
            'curlExtensionMissing' => Piwik::hasUserSuperUserAccess() && CheckRunner::capabilities()->curlMissing(),
            'transport' => Piwik::hasUserSuperUserAccess() ? CheckRunner::capabilities()->transportName() : null,
            // why every address reads not checkable: for every viewer
            'internetFeaturesOff' => !InternetAccess::checksAllowed(),
            'outsideActive' => $report->outsideActive(),
            'outsideResultsAt' => $outsideResultsAt,
            'outsideLastAt' => $report->outsideLastAt(),
            // the server's cron: super users only (the same state as the cron hints of the screens)
            'cron' => Piwik::hasUserSuperUserAccess() ? $this->cron() : null,
            'suggestedLoginHost' => $loginHosts['suggested'],
            'loginHostPending' => $loginHosts['pending'],
            'loginHostInUse' => $loginHosts['inUse'],
            'loginHostOutage' => $ofMatomo ? LoginHostOutage::named(time()) : null,
        ];
    }

    /**
     * Uptime per check target and source over a Matomo period: uptime in percent of the measured time, coverage
     * (measured time in percent of the period, up to now), number of outages and response times. Over HTTP Matomo cuts
     * the list at 100 rows unless the request names filter_limit (-1 = all rows): a website with many Tag Manager
     * containers needs it.
     *
     * @param int $idSite website ID, or 0 for the Matomo instance
     * @param string $period day|week|month|year|range (Matomo's periods, in the website's timezone; UTC for idSite 0)
     * @param string $date a date (YYYY-MM-DD, today, yesterday) or for range "YYYY-MM-DD,YYYY-MM-DD" or lastN (today and
     *                     the N - 1 days before it, e.g. last2)
     * @param string $source all|local|external; local = checked from the Matomo server, external = from outside (another plugin);
     *                       default all
     * @param int $timezoneOf only with idSite 0: a website ID whose timezone the period follows (view access needed);
     *                        default 0 = UTC
     * @return array list of {targetKey: string, kind: string, source: local|external, uptimePercent: float|null (null
     *               when nothing was measured; null for kind processing), coveragePercent: float, outages: int,
     *               samples: int, p50Ms: int|null, p95Ms: int|null, maxMs: int|null}; kind processing is the
     *               processing time of real tracking requests (p50Ms, p95Ms, maxMs only); periods up to 31 days are
     *               computed from hourly values (kept 90 days), longer ones and those that began more than 90 days
     *               ago from UTC days (kept 400 days). p50Ms and p95Ms are approximations for a period of more than one
     *               hour or day: the median of its hours' or days' p50Ms and the 95th percentile of their p95Ms, each
     *               counted once, whatever its samples (getResponseTimes has the values and what a day's are made of)
     */
    public function getUptime($idSite, $period, $date, $source = 'all', $timezoneOf = 0)
    {
        $idSite = $this->viewableSite($idSite);
        $source = $this->oneOf('source', $source, UptimeReport::SOURCES);
        $report = new UptimeReport();

        return $report->uptime($idSite, $this->range($report, $idSite, $period, $date, $timezoneOf), $source);
    }

    /**
     * The hour strip of a website (idSite 0: Matomo itself) over a whole Matomo period, with a fixed axis: one cell per
     * hour for a day (and a range up to two days), per day in the website's timezone for a week, a month or a range up
     * to 31 days, per UTC day beyond and for every period that began more than 90 days ago (hourly values are kept that
     * long). A cell sums the switched-on check targets of the group (see group): up when all measured time was up, down
     * when none was, partial between, none when nothing was measured, future after now.
     *
     * @param int $idSite website ID, or 0 for the Matomo instance
     * @param string $period day|week|month|year|range (Matomo's periods, in the website's timezone; UTC for idSite 0)
     * @param string $date a date (YYYY-MM-DD, today, yesterday) or for range "YYYY-MM-DD,YYYY-MM-DD" or lastN (today and
     *                     the N - 1 days before it, e.g. last2)
     * @param string $source which results the cells sum: local (checked from the Matomo server), external (checked from
     *                       outside, by another plugin) or all (default): both added up, so an hour measured from both
     *                       sides counts its seconds twice (up to 7200 measured seconds per target and hour) and a cell
     *                       is up only when every side found every target up for all its measured time; firstMeasured
     *                       is then the first hour either side measured. The uptime page asks local and external apart
     *                       (one strip each)
     * @param int $timezoneOf only with idSite 0: a website ID whose timezone the period follows; default 0 = UTC
     * @param string $group which targets the strip sums: all (default) every switched-on target of idSite; matomo
     *                      Matomo's own addresses plus the website's Tag Manager containers (their file is served by
     *                      Matomo; not for anonymous viewers); website the website's addresses and tracking proxy
     *                      without its containers. With idSite 0 only all or matomo.
     * @return array {grain: hour|day (a day and a range up to two days: hour, longer periods: day; also a day that began
     *               more than 90 days ago, whose hourly values are gone: one cell from its day's values), days:
     *               local|utc|null (with grain day: whether a cell is a day in the website's timezone or a UTC day),
     *               cells: list of {time: ISO time (the start of the local hour or the local
     *               day, as a UTC instant; in zones with half or quarter hours an hour cell starts at :30 or :15 UTC
     *               (Asia/Kolkata, Asia/Kathmandu) and the UTC hours at its edges count with their part, so
     *               measuredSeconds and upSeconds are prorated and rounded; on a clock change a day has 22 to 26 hour
     *               cells and a local day 22 to 26 hours (Antarctica/Troll moves by two hours; where the clock moves by
     *               30 minutes, Australia/Lord_Howe, one of the day's cells is half an hour long)),
     *               measuredSeconds: int, upSeconds: int, checks: int (how many checks the cell stands for: per hour the
     *               most any one of the strip's targets had from one side, summed over the cell, since a run checks its
     *               targets together; with days utc the most any one target had that day; targets that measured nothing
     *               do not count; 0 also when only a check from the hour before reaches into the cell. A check that ran
     *               hourly counts for its whole hour in measuredSeconds, so with one check per hour measuredSeconds says
     *               little about how closely the address was watched: where a check stands for 25 minutes or more on
     *               average, Visitors > Uptime names the number of checks, and the measured share only below 95 %),
     *               state: up|down|partial|none|future}, end: ISO time (the end of
     *               the last cell: the period's end, with days utc the end of its last UTC day; a cell lasts up to the
     *               next cell's time, the last one up to end), firstMeasured: ISO time|null
     *               (the start of the first hour in which any of the strip's targets was measured, at any time, also
     *               after the period: a period before it reads "measurements start on"; once the hourly values are gone
     *               (90 days) the start of that UTC day; null when nothing was ever measured), measuredSince: ISO time|null
     *               (when the measuring of the strip's targets began, only where that is inside the period: the time
     *               before it was not missed; null when they were measured from the period's start on, or not at all by
     *               its end. To the second for the checks from the Matomo server while each of them is kept (14 days);
     *               for older ones and for results from outside worked out: the end of the first measured hour, or of
     *               the UTC day once the hourly values are gone, less what was measured of it, so a pause inside that
     *               first hour or day moves it later)}; at most 367 cells; a period longer than 366 days is refused
     *               with HTTP 400 naming 'period'
     */
    public function getTimeline($idSite, $period, $date, $source = 'all', $timezoneOf = 0, $group = 'all')
    {
        $idSite = $this->viewableSite($idSite);
        $source = $this->oneOf('source', $source, UptimeReport::SOURCES);
        $group = $this->oneOf('group', $group, $idSite === 0 ? ['all', 'matomo'] : UptimeReport::GROUPS);
        if ($group === 'matomo') {
            // Matomo's own health, as for idSite 0: never anonymous visitors of a public dashboard
            Piwik::checkUserIsNotAnonymous();
        }
        $report = new UptimeReport();
        // the whole period: the strip has a fixed axis, the hours or days after now are "future"
        $range = $this->range($report, $idSite, $period, $date, $timezoneOf, false);
        $this->atMostDays($range, self::MAX_TIMELINE_DAYS);
        $zoneSite = $idSite > 0 ? $idSite : (int) $timezoneOf;
        $timezone = $zoneSite > 0 ? Site::getTimezoneFor($zoneSite) : 'UTC';

        return $report->timeline($idSite, $range, $source, $timezone, (string) $period, $group);
    }

    /**
     * Response time series of one check target over a Matomo period: how fast it answered hour by hour or day by day.
     * targetKey "processing" (idSite 0) is the tracker's processing time of real tracking requests. Example: the row
     * "Tracker" of Visitors > Uptime is targetKey processing, grain timeline, timezoneOf the website; when processing has
     * no value in the period, targetKey tracker, source local. Each cell of the row shows the point whose middle (30
     * minutes after time, with days 12 hours) lies in the cell of getTimeline, and the row's end the median of these
     * points' p50Ms. Over HTTP Matomo cuts the list after its first 100 points unless the request names filter_limit (-1 =
     * all points): without it the hours of more than four days and the days of a year end early and read as not measured.
     *
     * @param int $idSite website ID, or 0 for the Matomo instance
     * @param string $period day|week|month|year|range
     * @param string $date a date (YYYY-MM-DD, today, yesterday) or for range "YYYY-MM-DD,YYYY-MM-DD" or lastN (today and
     *                     the N - 1 days before it, e.g. last2)
     * @param string $targetKey a key from getTargets, e.g. "tracker", "web:1a2b3c4d" or "processing" (idSite 0: the
     *                          processing time of real tracking requests)
     * @param string $source all|local|external, default all
     * @param int $timezoneOf only with idSite 0: a website ID whose timezone the period follows; default 0 = UTC
     * @param string $grain what a point covers, default auto. auto: an hour for periods up to 31 days, a UTC day for longer
     *                      ones and for those that began more than 90 days ago (hourly values are kept that long);
     *                      nothing for a newer period without any hour measured. hour: the UTC hours whose middle lies in the period
     *                      (one for each hour of the local day, also in zones with half or quarter hours; only on a clock
     *                      change in Australia/Lord_Howe and Pacific/Chatham the day has one more cell, shorter than an
     *                      hour, whose requests count in the hour after it), periods up to 31 days only, longer ones are
     *                      refused with HTTP 400 naming 'period'; none once the hourly values are gone; the running hour
     *                      up to the last check run. day: the UTC days whose noon lies in the period (one for each local
     *                      day), kept 400 days; the running day up to the last check run. timeline: the grain of
     *                      getTimeline for the same period and date (hour for a day and a range up to two days, else
     *                      day, also once the hourly values are gone); with days, where local midnight is noon in UTC (UTC+12 and UTC-12), also the UTC day at
     *                      the period's end, the last cell of a getTimeline in UTC days
     * @return array list of {time: ISO time (start of the UTC hour or UTC day), source: local|external, samples: int (the
     *               checks; for processing the tracking requests measured, a sample of all, without bulk requests), p50Ms:
     *               int|null (the median in milliseconds; null when nothing answered or nothing was measured), p95Ms:
     *               int|null (95 % were at most that slow), maxMs: int|null, uptimePercent: float|null}; only hours and
     *               days with a check or a tracking request, so one that is missing was not measured (for processing
     *               also what no check run counted: tracking requests more than 2 days before the first check run ever,
     *               and in a longer pause of the checks those more than 13 days before its end). The values of
     *               an hour come from its checks or requests, those of a day from its checks; for source external a day's
     *               p50Ms is the median of its hours' p50Ms and its p95Ms the 95th percentile of its hours' p95Ms, every
     *               hour counted once. For processing a day's p50Ms and p95Ms are the median and the 95 % value of all the
     *               requests it counts in samples, the running day's too. Only for days before the update to version 5.6.0
     *               (except the last ones before it), and for a day that began more than 2 days before the first check run
     *               ever, they are an approximation from its hours' values weighted by their requests (days already older
     *               than 90 days at the update: not weighted). samples and maxMs are those of every request counted. With
     *               a grain other than auto each point also has
     *               upSamples: int (how many of the samples found the target reachable: p50Ms, p95Ms and maxMs come from
     *               these; for processing every request measured), and for targetKey processing slow: bool (that hour or
     *               day counts as slow: p50Ms is above the setting "Slow tracker from (ms)", getStatus processing.limitMs,
     *               and at least 20 requests were measured, the rule of getStatus processing.slow applied to each
     *               point. Every hour and day, past ones too, is judged by the value the setting has now, when the API
     *               is called; an earlier value of the setting is not kept. Visitors > Uptime counts these cells under
     *               the row, "3 hours above 1,000 ms"); with days, for targetKey processing also slowHours: int|null (how
     *               many of that UTC day's hours count as slow by the same rule, also when the day's own median does not;
     *               null for days older than 90 days, whose hourly values are gone). A point with samples,
     *               p50Ms null and uptimePercent below 100: no check of that hour or day reached the target. Past hours and
     *               days of an outage that clearLoginHostOutage counted as reachable: uptimePercent counts its checks as
     *               reachable, upSamples and the response times still leave them out. Empty for Matomo's own targets before
     *               the first check run
     */
    public function getResponseTimes($idSite, $period, $date, $targetKey, $source = 'all', $timezoneOf = 0, $grain = 'auto')
    {
        $idSite = $this->viewableSite($idSite);
        $source = $this->oneOf('source', $source, UptimeReport::SOURCES);
        $grain = $this->oneOf('grain', $grain, UptimeReport::GRAINS);
        $report = new UptimeReport();
        // with a grain of its own the whole period, as the strip: the days and hours it names do not depend on the time
        $range = $this->range($report, $idSite, $period, $date, $timezoneOf, $grain === 'auto');
        if ($grain === 'hour') {
            $this->atMostDays($range, UptimeReport::HOUR_ROWS_DAYS);
        }
        $key = $this->targetKey($targetKey);
        if ($idSite === 0 && in_array($key, array_merge(Kind::INSTANCE, [Kind::PROCESSING]), true)
            && (new TargetStore())->get(0, $key) === null
        ) {
            // Matomo's own targets exist from the first check run (or the first sampled tracking request) on
            return [];
        }

        return $report->responseTimes($this->target($idSite, $key), $range, $source, $grain, Params::text($period));
    }

    /**
     * Outages of a website's check targets (idSite 0: of Matomo's own targets, and the gaps in which Matomo itself
     * ran no checks) that overlap a Matomo period, newest first. Use durationInPeriodSeconds, not durationSeconds, to
     * add up the downtime of a period: an outage from 23:30 to 00:30 counts 30 minutes on each day. Outages of several
     * targets may overlap; each target counts its own. With source=all (the default) an outage seen from both sides
     * comes as one row per source (local, external), so do not sum the rows: Visitors > Uptime counts the outages of
     * one group (Matomo's own addresses with the website's Tag Manager containers, or the website's addresses and
     * tracking proxy) that overlap or touch as one outage, whatever side saw them, and the downtime as the union of
     * their parts (startInPeriod plus durationInPeriodSeconds). Example: the website's address down from the Matomo
     * server 08:00 to 09:00 and from outside 08:30 to 09:30 is one outage of 1 h 30 min, not 2 h. An outage of the
     * Matomo server that is open when its checks stop sending requests (Matomo's internet features off, PHP functions
     * disabled, a name that needs PHP intl: the notes internet_off, php_disabled and needs_intl of getStatus) ends at
     * its last failed check: a run that sends nothing never moves an outage's end. With one failed check it lasts 0
     * seconds and comes for the periods that contain its start. An outage from outside that is open when its source stops
     * delivering (outsideActive of getStatus is false) stays open here, though it is known only up to outsideLastAt of
     * getStatus: Visitors > Uptime counts it up to that check. One that is open when only the checks of its address from
     * outside end (switched off there or here, or the license of the other plugin ended) ends here at its latest check with
     * openAtEnd true: nobody saw it end, so durationSeconds is what is known, and it may have gone on. Over HTTP Matomo
     * cuts the list at 100 rows unless the request names filter_limit (-1 = all rows): for more than 100 outages send both
     * limit and filter_limit=-1.
     * A row of type "cleared" was no outage: Matomo's interface sent visitors to its sign-in page on another host, which
     * the settings did not name yet, and a super user counted that time as reachable (clearLoginHostOutage). It keeps its
     * start and end and counts nowhere: leave it out when you count outages or add up downtime. While that call
     * accepts an outage, for 24 hours after the check run that ended it or until a second such outage ends, the outage has
     * clearable true for super users.
     *
     * @param int $idSite website ID, or 0 for the Matomo instance
     * @param string $period day|week|month|year|range
     * @param string $date a date (YYYY-MM-DD, today, yesterday) or for range "YYYY-MM-DD,YYYY-MM-DD" or lastN (today and
     *                     the N - 1 days before it, e.g. last2)
     * @param string $state all|open|closed, default all
     * @param int $limit 1 to 1000, default 100: at most that many outages, the newest ones
     * @param string $source all|local|external, default all
     * @param int $timezoneOf only with idSite 0: a website ID whose timezone the period follows; default 0 = UTC
     * @return array list of {idIncident: int, type: outage|gap|cleared, targetKey: string|null, kind: string|null, source:
     *               local|external, start: ISO time, end: ISO time|null (null while open; the last failed check for
     *               an outage of the Matomo server that was open when its checks stopped sending, see above),
     *               durationSeconds: int (the whole outage, until now while open), startInPeriod: ISO time (the later
     *               of start and the period's start), durationInPeriodSeconds: int (the seconds from startInPeriod to
     *               the earliest of end, the period's end and now; 0 when the outage only touches the period or lasts
     *               0 seconds), open: bool, openAtEnd: bool (true: from outside, and still open at end, when the checks
     *               of its address from there ended, see above; always false while open), cause: string|null
     *               (the error of the first failed check; login_host for type cleared), detail: string|null (e.g.
     *               "HTTP 500"), failedChecks: int, clearable: bool (true for at most one outage, only for super users and
     *               only with idSite 0: every failed check of it ended on the host that the setting "Login host for
     *               single sign-on" did not name yet, and clearLoginHostOutage counts it as reachable; from the check run
     *               that ended it, once the setting named that host, for 24 hours or until a second such outage ends, while
     *               the setting still names it and no results checked from outside are active; false for everyone else and
     *               every other row)}
     */
    public function getIncidents($idSite, $period, $date, $state = 'all', $limit = 100, $source = 'all', $timezoneOf = 0)
    {
        $idSite = $this->viewableSite($idSite);
        $state = $this->oneOf('state', $state, ['all', 'open', 'closed']);
        $limit = $this->wholeNumber('limit', $limit, 1, 1000);
        $source = $this->oneOf('source', $source, UptimeReport::SOURCES);
        $report = new UptimeReport();
        $clearable = $idSite === 0 && Piwik::hasUserSuperUserAccess() ? LoginHostOutage::offered(time()) : null;

        return $report->incidents($idSite, $this->range($report, $idSite, $period, $date, $timezoneOf), $state, $limit, $source, $clearable);
    }

    /**
     * TLS certificates of a website's https targets (idSite 0: of Matomo's own addresses) with their expiry. Warning
     * from the super user setting (default 14 days before), critical from 3 days before. As read from the Matomo server,
     * else from outside while another plugin delivers such results (see getStatus). A target whose latest result from the
     * server sent nothing (note php_disabled, internet_off or needs_intl) has no certificate from the server here: no
     * check confirms the stored date. Over HTTP Matomo cuts the list at 100 rows unless the request names filter_limit
     * (-1 = all rows).
     *
     * @param int $idSite website ID, or 0 for the Matomo instance
     * @return array list of {targetKey: string, host: string|null (null for Matomo's own addresses unless super user),
     *               notAfter: Y-m-d, daysLeft: int, level: ok|warning|critical|expired}, soonest expiry first
     */
    public function getCertificates($idSite)
    {
        $idSite = $this->viewableSite($idSite);
        $report = new UptimeReport();
        $out = [];
        // Matomo's own addresses only for super users
        $withHosts = $idSite > 0 || Piwik::hasUserSuperUserAccess();
        foreach ($report->status($idSite, true) as $row) {
            if ($row['certificate'] === null) {
                continue;
            }
            $host = $withHosts ? (string) parse_url((string) $row['url'], PHP_URL_HOST) : null;
            $out[] = ['targetKey' => $row['targetKey'], 'host' => $host] + $row['certificate'];
        }
        usort($out, static fn(array $a, array $b): int => $a['daysLeft'] <=> $b['daysLeft']);

        return $out;
    }

    /**
     * The check targets of a website (idSite 0: Matomo's interface, tracker endpoint and JavaScript tracker) and the
     * addresses found on the website that were only suggested, not adopted: none that one of these targets has by now,
     * switched on or off. For Matomo's own addresses also what a reset (deleteTarget) would check from the next run on, so
     * a client can say it before the reset.
     *
     * @param int $idSite website ID, or 0 for the Matomo instance (URLs of idSite 0 only for super users)
     * @return array {targets: list of {targetKey: string, kind: string, url: string|null, urlSource:
     *               default|detected|manual, enabled: bool, lastCheckedAt: ISO time|null, resetUrl: string|null (idSite 0
     *               ui, tracker and js, super users only: the address a reset brings back, the one the next sync of
     *               Matomo's own addresses writes; normally the current url while urlSource is default, but right after
     *               a reset, or after Matomo's address or the setting changed, url still holds the old one until the
     *               next check run; checked only while the target is switched on; null for every other target and user,
     *               and when it cannot be read),
     *               resetFrom: setting|matomo|null (where resetUrl comes from: setting = the setting "Tracker address"
     *               (trackerBaseUrl, tracker and js while it is set), matomo = Matomo's own address; null with resetUrl
     *               null)}, suggestions: list of {idSite: int, key: string, kind: string, url: string}}
     */
    public function getTargets($idSite)
    {
        $idSite = $this->viewableSite($idSite);
        $withUrls = $idSite > 0 || Piwik::hasUserSuperUserAccess();
        $reset = $idSite === 0 && $withUrls ? self::resetUrls() : [];
        $listed = (new TargetStore())->forSite($idSite);
        $targets = [];
        foreach ($listed as $target) {
            $to = $idSite === 0 ? ($reset[$target->kind] ?? null) : null;
            $targets[] = self::targetRow($target, $withUrls)
                + ['resetUrl' => $to['url'] ?? null, 'resetFrom' => $to['from'] ?? null];
        }

        // Matomo's own addresses, also found ones, only for super users
        return ['targets' => $targets, 'suggestions' => $withUrls ? self::suggestionsFor($idSite, $listed) : []];
    }

    /**
     * Adds a check target by hand: another address of the website or its tracking proxy (admin of the website), or
     * one of Matomo's own addresses (idSite 0, super users), which replaces the default. An address a target of the
     * website checks already is not added twice: that target comes back as it is, switched on.
     *
     * @param int $idSite website ID (admin access), or 0 for the Matomo instance (super user)
     * @param string $kind web|proxy for a website (at most 5 web targets per website), ui|tracker|js for idSite 0
     * @param string $url http:// or https:// address without user name or password, at most 2048 characters
     * @return array the target: {targetKey: string, kind: string, url: string, urlSource: default|detected|manual
     *               (manual for a new one), enabled: bool, lastCheckedAt: ISO time|null (null for a new one)}
     */
    public function addTarget($idSite, $kind, $url)
    {
        $idSite = $this->writableSite($idSite);
        $kind = $this->oneOf('kind', $kind, $idSite === 0 ? Kind::INSTANCE : [Kind::WEB, Kind::PROXY]);
        $url = $this->url($url, $kind);
        $store = new TargetStore();
        $key = $kind === Kind::WEB ? DefaultTargets::webKey($url) : $kind;
        if ($kind === Kind::WEB) {
            // an address a target of the website checks already, whatever its key (a main target keeps its key when its
            // address changes; a row the 5.11.0 update repaired keeps the key of its escaped address): that target
            foreach ($store->forSite($idSite) as $target) {
                if ($target->kind === Kind::WEB && TargetStore::sameAddress($target->url, $url)) {
                    $key = $target->key;
                    break;
                }
            }
            // the key belongs to a target that checks another address: a key of its own, never that target rewritten
            $key = $store->freeKey($idSite, $key, $url);
        }
        $existing = $store->get($idSite, $key);
        // the address is checked already: that target as it is (a default keeps following Matomo's address), switched on
        if ($existing !== null && TargetStore::sameAddress($existing->url, $url) && $store->listed($idSite, $key) !== null) {
            return self::targetRow($existing->enabled ? $existing : ($store->setEnabled($idSite, $key, true) ?? $existing), true);
        }
        // a new target, or a retired one checked again
        if ($kind === Kind::WEB && ($existing === null || $store->listed($idSite, $key) === null)) {
            $webTargets = array_filter($store->forSite($idSite), static fn(Target $t): bool => $t->kind === Kind::WEB);
            if (count($webTargets) >= self::MAX_WEB_TARGETS) {
                throw $this->error(Piwik::translate('FeinwerkUptimeMonitor_ErrorTargetLimit', [self::MAX_WEB_TARGETS]));
            }
        }

        return self::targetRow($store->setUrl($idSite, $key, $kind, $url, TargetStore::SOURCE_MANUAL, $existing->extra ?? self::extra()), true);
    }

    /**
     * Changes the address of a check target or switches it off and on. A changed address counts as set by hand and
     * is never replaced by Matomo's default or by detection.
     *
     * @param int $idSite website ID (admin access), or 0 for the Matomo instance (super user)
     * @param string $targetKey a key from getTargets
     * @param string $url the new http(s) address; empty: unchanged
     * @param string $enabled 1 (check it), 0 (do not check it); empty: unchanged
     * @return array the target: {targetKey: string, kind: string, url: string, urlSource: default|detected|manual,
     *               enabled: bool, lastCheckedAt: ISO time|null}
     */
    public function updateTarget($idSite, $targetKey, $url = '', $enabled = '')
    {
        $idSite = $this->writableSite($idSite);
        $target = $this->listedTarget($idSite, $targetKey);
        $store = new TargetStore();
        if (Params::text($url) !== '') {
            $target = $store->setUrl($idSite, $target->key, $target->kind, $this->url($url, $target->kind), TargetStore::SOURCE_MANUAL, $target->extra);
        }
        if (Params::text($enabled) !== '') {
            $target = $store->setEnabled($idSite, $target->key, $this->flag('enabled', $enabled));
        }

        return self::targetRow($target, true);
    }

    /**
     * Removes a check target that was added by hand or found on the website. One of Matomo's own addresses changed by
     * hand (ui, tracker, js of idSite 0) is reset instead: Matomo's address (for the tracker the setting trackerBaseUrl)
     * is checked again from the next run on, under the same entry, so its history stays. Defaults themselves cannot be
     * removed: switch them off with updateTarget and enabled=0.
     *
     * @param int $idSite website ID (admin access), or 0 for the Matomo instance (super user)
     * @param string $targetKey a key from getTargets
     * @return array {deleted: true, targetKey: string, reset: bool (true: one of Matomo's own addresses was reset to
     *               Matomo's address, the entry and its history stay)}
     */
    public function deleteTarget($idSite, $targetKey)
    {
        $idSite = $this->writableSite($idSite);
        $target = $this->listedTarget($idSite, $targetKey);
        if ($target->urlSource === TargetStore::SOURCE_DEFAULT) {
            throw $this->error(Piwik::translate('FeinwerkUptimeMonitor_ErrorDefaultTarget', [$target->key]));
        }
        $reset = $idSite === 0 && in_array($target->kind, Kind::INSTANCE, true);
        if ($reset) {
            (new TargetStore())->backToDefault([$target->id]);
        } else {
            (new TargetStore())->delete($idSite, $target->key);
        }
        // Matomo's default comes back with the next check run, not only with the hourly sync
        Option::delete(CheckRunner::OPTION_SYNCED_INPUTS);

        return ['deleted' => true, 'targetKey' => $target->key, 'reset' => $reset];
    }

    /**
     * Reads the website's main page now and says which tracker, tracking proxy and Tag Manager containers it uses.
     * Addresses on Matomo's host or the website's own hosts can be adopted; others are only suggested. Without apply,
     * nothing is changed (dry run). The daily check does the same by itself.
     *
     * @param int $idSite website ID (admin access)
     * @param int $apply 0 (default): only show; 1: adopt and store the suggestions, only when the main page was read
     * @return array {found: {trackerUrl: string|null, jsUrl: string|null, containerUrls: {id: url}}, adopt: list of
     *               {idSite: int, key: string, kind: string, url: string}, suggest: list of the same, applied: bool
     *               (true when apply=1 changed the stored targets and suggestions; false without apply, and when the
     *               main page could not be read, answered with an HTTP error or was empty: then nothing changed),
     *               readError: string|null (why the main page could not be read, so that nothing was found: internet_off
     *               while Matomo's internet features are off (see getStatus internetFeaturesOff), php_disabled, or a
     *               transport error such as dns, connect, tls, timeout, blocked, proxy; null when the page was read)}
     */
    public function detectTargets($idSite, $apply = 0)
    {
        $idSite = $this->writableSite($idSite, false);
        $apply = $this->flag('apply', $apply);
        // the main page by its key, which stays when its address was changed by hand (the https hint, the pencil)
        $mainKey = (new TargetStore())->mainKeys([$idSite => DefaultTargets::webKey(trim((string) Site::getMainUrlFor($idSite)))])[$idSite];
        $main = null;
        foreach ((new TargetStore())->forSite($idSite) as $target) {
            if ($target->kind === Kind::WEB && $target->key === $mainKey) {
                $main = $target;
            }
        }
        if ($main === null) {
            throw $this->error(Piwik::translate('FeinwerkUptimeMonitor_ErrorNoMainUrl'));
        }

        $job = new DetectionJob(new TargetStore());
        $response = CheckRunner::prober(CheckRunner::guard())->probeAll([$main], microtime(true) + 15)[$main->id] ?? null;
        $found = $job->read($response !== null ? $response->body : '', $response !== null ? $response->finalUrl : $main->url);
        $matomoHost = (string) ($main->extra['matomoHost'] ?? '');
        $plan = $job->plan([$idSite => ['url' => $main->url, 'found' => $found]], $matomoHost, [$idSite => self::siteHosts($idSite)]);
        // only what was read changes anything, the same rule as in the daily run (CheckRunner)
        $read = $response !== null && $response->error === null && $response->status !== null && $response->status < 400
            && $response->body !== '';
        $applied = $apply && $read;
        if ($applied) {
            $job->apply($plan, [$idSite]);
        }
        $strip = static fn(array $c): array => ['idSite' => $c['idSite'], 'key' => $c['key'], 'kind' => $c['kind'], 'url' => $c['url']];
        // Matomo's own addresses are for super users only, also as suggestions
        $visible = static fn(array $c): bool => $c['idSite'] > 0 || Piwik::hasUserSuperUserAccess();

        return [
            'found' => ['trackerUrl' => $found->trackerUrl, 'jsUrl' => $found->jsUrl, 'containerUrls' => $found->containerUrls],
            'adopt' => array_map($strip, $plan['adopt']),
            'suggest' => array_values(array_map($strip, array_filter($plan['suggested'][$idSite] ?? [], $visible))),
            'applied' => $applied,
            'readError' => $response !== null ? $response->error : null,
        ];
    }

    /**
     * Checks a website's targets (idSite 0: Matomo's own) right now and stores the results; sends no alert. At most
     * once a minute per website; answers HTTP 429 sooner. Where a website or Matomo was never checked, Visitors > Uptime
     * calls it once by itself (for users who may), and so does the administration page: idSite 0, then the first ten
     * websites one after the other. On a new installation the first call, for any idSite, also finds the addresses of
     * every website; it checks only those of idSite.
     *
     * @param int $idSite website ID (admin access), or 0 for the Matomo instance (super user)
     * @return array {locked: bool (another check run is going; nothing done), results: list of {targetKey: string,
     *               outcome: up|down|not_checkable, error: string|null, note:
     *               protected|too_large|php_disabled|internet_off|needs_intl|https_redirect|https_only|ipv4_tls|
     *               ipv4_connect|ipv6_tls|ipv6_connect|null (as in getStatus: for users with admin access to the website,
     *               which this method requires; the notes of Matomo's own addresses, also its Tag Manager containers on
     *               Matomo's default address, only for super users;
     *               php_disabled: the server's PHP disables functions the check needs, named by getStatus
     *               disabledPhpFunctions; internet_off: Matomo's internet features are off, nothing was sent, see
     *               getStatus internetFeaturesOff; needs_intl: the host needs PHP's intl extension; https_redirect: up
     *               after the redirect to its own address with https; https_only: up, but only with https; ipv4_tls,
     *               ipv4_connect, ipv6_tls, ipv6_connect: up, but one of the host's IP addresses does not work, named
     *               once two checks in a row found such an address),
     *               httpStatus: int|null, responseMs: int}}
     */
    public function checkNow($idSite)
    {
        $idSite = $this->writableSite($idSite);
        $last = (int) Option::get(self::OPTION_NOW_PREFIX . $idSite);
        $wait = $last + self::NOW_RATE_SECONDS - time();
        if ($wait > 0) {
            throw $this->error(Piwik::translate('FeinwerkUptimeMonitor_ErrorCheckNowTooSoon', [$wait]), null, 429);
        }

        return $this->check($idSite);
    }

    /**
     * Saves the setting "Login host for single sign-on" and checks Matomo's own addresses (idSite 0) at once: the
     * interface then counts as reachable when it forwards to that host. For the question of getStatus suggestedLoginHost:
     * pass the host it named once a person confirmed that it is the sign-in page of this Matomo. The check does not wait
     * for the minute of checkNow; while another check run is going it waits up to 10 seconds for its end. This changes a
     * system setting of the plugin for the whole Matomo, and unlike Matomo's own settings form it asks for no password.
     * While the interface is up through that host, getStatus names it as loginHostInUse. To change or empty the setting
     * again: Administration > System > General settings > Feinwerk Uptime Monitor.
     *
     * @param string $host the host name of the sign-in page, e.g. "login.example.com": letters, digits, dots and hyphens,
     *                     without https://, port or path, at most 253 characters; anything else, also an empty value, is
     *                     refused with HTTP 400 naming 'host' (super users only)
     * @return array {loginHost: string (as saved, lower case), locked: bool (another check run is still going after those
     *               10 seconds: the setting is saved, the next run uses it), results: list of {targetKey: string, outcome: up|down|not_checkable,
     *               error: string|null, note: string|null, httpStatus: int|null, responseMs: int} (as in checkNow, of
     *               targetKey ui, tracker and js; empty while locked), outage: {idIncident: int, start: ISO time, end: ISO
     *               time}|null (the outage of the interface that the missing login host explains, because every failed
     *               check of it ended on this host: getIncidents gives it clearable true, and clearLoginHostOutage counts it
     *               as reachable. The check run that ends it names it, this call's or any other, for 24 hours or until a
     *               second such outage ends, and every call until then gives it again while it is not cleared and the
     *               setting names the same host. null when there was none, when the run that ends it is still to come
     *               (locked), when one of its failed checks ended anywhere else, e.g. with an error of Matomo's own, and
     *               while results checked from outside are active)}
     */
    public function setLoginHost($host)
    {
        Piwik::checkUserHasSuperUserAccess();
        $host = $this->loginHost($host);
        $settings = new SystemSettings();
        try {
            $settings->loginHost->setValue($host);
        } catch (\Exception $e) {
            // e.g. fixed in config.ini.php: Matomo's own message names the setting
            throw $this->error($e->getMessage(), $e);
        }
        $settings->save();
        $report = $this->runNow(0);
        // a run is over within seconds: with this check the answer has the interface's new state and names its outage
        $capabilities = CheckRunner::capabilities();
        if ($report->locked) {
            // the waiting comes on top of the check: where PHP's time limit counts it (Windows), 30 seconds may not do
            Runtime::raiseTimeLimit($capabilities, self::LOGIN_HOST_TIME_LIMIT);
        }
        for ($tries = self::LOGIN_HOST_TRIES; $report->locked && $tries > 0 && Runtime::canPause($capabilities); $tries--) {
            Runtime::pause($capabilities, 1);
            $report = $this->runNow(0);
        }

        return ['loginHost' => $host] + $this->checked(0, $report) + ['outage' => LoginHostOutage::named(time())];
    }

    /**
     * Counts the outage of Matomo's interface that the missing setting "Login host for single sign-on" explains as
     * reachable: every failed check of it ended on that host. getIncidents gives that outage clearable true, and
     * setLoginHost names it in its field outage; it does not matter where the setting was saved. The uptime of the hours and
     * days concerned, the strips and the number of outages then read as if the interface had been reachable; other outages
     * in the same hours stay. In getIncidents the outage stays as type "cleared" with its start and end. This cannot be
     * undone. An alert that Feinwerk Sentinel has sent stays in its history. The response times of the past hours and
     * days stay without a value for the time of the outage; only what the next check run counts anew from the single checks
     * gets them: the last two hours and a day that is not over yet.
     *
     * @param int $idIncident the idIncident of that outage, within 24 hours of the check run that ended it, while no second
     *                        such outage has ended since (only the latest one can be cleared), the setting still names that
     *                        login host and no results checked from outside are active; any other outage is refused with
     *                        HTTP 400 naming 'idIncident' (super users only). One that is cleared already stays as it is, so
     *                        the call may be repeated when its answer was lost.
     * @return array {cleared: bool, locked: bool (another check run is going: nothing was changed, call again in a minute)}
     */
    public function clearLoginHostOutage($idIncident)
    {
        Piwik::checkUserHasSuperUserAccess();
        $idIncident = $this->wholeNumber('idIncident', $idIncident, 1, PHP_INT_MAX);
        if (!LoginHostOutage::isOffered($idIncident, time())) {
            throw $this->badParameter(new InvalidParameter('idIncident', (string) $idIncident, ['the idIncident of the outage with clearable true in getIncidents, also named by setLoginHost, within 24 hours and while the setting still names that login host and no results from outside are active']));
        }
        $lock = new RunLock();
        if (!$lock->acquire(CheckRunner::LOCK_MARGIN)) {
            return ['cleared' => false, 'locked' => true];
        }
        try {
            LoginHostOutage::clear($idIncident, time());
        } finally {
            $lock->release();
        }

        return ['cleared' => true, 'locked' => false];
    }

    /**
     * Overview for super users: one row for Matomo (idSite 0) and one per website with check targets, saying how many
     * of its switched-on targets are up, down or cannot be checked, and how many are switched off. Tag Manager
     * containers count in Matomo's row: their file is served by the Matomo server. Checked from the Matomo server;
     * while another plugin delivers results checked from outside (an active source of getExternalSources), each target
     * combines both sides as Visitors > Uptime does: down when either side finds it down, up when one side reaches it
     * and none finds it down, not checkable only when no side can check it, stale only when no side has a current
     * result. A result from outside that cannot check a target (e.g. a private address) counts for nothing: the
     * server's result alone gives the target's state and last check. Over HTTP Matomo cuts the list at 100 rows (Matomo
     * and the first 99 websites) unless the request names filter_limit (-1 = all rows).
     *
     * @return array list of {idSite: int (0 = Matomo), name: string, timezone: string (the website's, Matomo's names
     *               such as Europe/Berlin or UTC+2; UTC for Matomo), targets: int (switched on), off: int (switched
     *               off), up: int, down: int, notCheckable: int, stale: int (results older than two check intervals: the
     *               checks stopped; counted neither as up nor as down; from outside older than 2 h 15 min), each
     *               switched-on target counted in at most one of up, down, notCheckable and stale (in none before its
     *               first check, except an address the server never checks: notCheckable at once, see serverRefuses of
     *               getStatus), lastCheckedAt: ISO time|null (the newest result of the row, of either side; a result
     *               of the server that sent nothing, note php_disabled, internet_off or needs_intl, is no check and
     *               does not count), certificateDaysLeft: int|null (soonest expiry, per target the server's
     *               certificate, else the one from outside, the server's only while its results send requests as in
     *               getStatus; negative when expired), certificateLevel:
     *               ok|warning|critical|expired|null (the level of that soonest certificate: warning from the super user
     *               setting, by default 14 days before, critical from 3 days before), containersDown: list of
     *               {idSite: int, name: string} (in Matomo's row: the websites whose Tag Manager container is not
     *               reachable; empty in the other rows), notCheckableOutside: int (how many of notCheckable cannot be
     *               checked from outside either, by the current result of an active source of getExternalSources; 0
     *               without one: then they cannot be checked from the Matomo server), downFromServerOnly: int (how many of
     *               down only the Matomo server finds down while the outside reaches them, by the latest result from
     *               outside (up to 2 h 15 min old): that result is up, it was checked more than the margin after the
     *               server's failure began (the start of the server's open outage, else its failing check; margin: the
     *               check run's time budget plus one minute, 120 seconds by default), and no outage seen from outside is
     *               open for the target or ended at or after the server's latest failing check; the screens show them
     *               as not reachable from the Matomo server, in amber; 0 without an active source. Limit: a target the
     *               server alone already failed to reach that then goes down for everyone counts here until the source
     *               delivers a newer result from outside), downFromOutsideOnly: int (how many of down only the outside
     *               finds down, by the same rule mirrored: the Matomo server does not find them down, has no outage of
     *               its own open for them or ended at or after the outside's latest failing result, and reaches them
     *               with a result checked more than the margin after the outside's failure began, cannot check them or
     *               has no current result; 0 without an active source). downFromServerOnly + downFromOutsideOnly <=
     *               down; the rest are down from both sides, or down from one side while the other has not checked them
     *               since the failure began or since its own outage ended, still sees an outage of its own, or (for
     *               downFromServerOnly) has no current result, hints: int (how many switched-on targets the Matomo
     *               server reaches, but with something to correct: the notes https_only, ipv4_tls, ipv4_connect,
     *               ipv6_tls and ipv6_connect of getStatus; counted beside the states, such a target is up unless
     *               it is down from outside), trackerSetByHand: list of string (Matomo's row only: tracker and/or js,
     *               the kinds whose address was set by hand or adopted from a suggestion, so the setting
     *               trackerBaseUrl is not used for them; removing that target with deleteTarget brings the setting's
     *               address back with the next run; empty in the other rows), suggestedLoginHost: string|null (Matomo's
     *               row only, null in the others: the host the latest check of Matomo's interface ended on, probably
     *               its single sign-on, as in getStatus; setLoginHost confirms it), loginHostPending: string|null (Matomo's
     *               row only: the login host of the settings while no check has used it yet, as in getStatus; checkNow with
     *               idSite 0 does), loginHostInUse: string|null (Matomo's row only: the login host of the settings while
     *               the interface is up through it, as in getStatus), loginHostOutage: {idIncident: int, start: ISO time,
     *               end: ISO time}|null (Matomo's row only: the outage that only the missing login host explains, while
     *               clearLoginHostOutage can count it as reachable, as in getStatus), outsideSource: {resultsAt:
     *               ISO time|null, alerts: bool, pausedUntil: ISO time|null}|null (Matomo's row only: the active source
     *               of getExternalSources, whose results from outside count here: when the latest arrived, null before its
     *               first ones or when it does not say, whether it sends alerts for outages itself, and until when
     *               somebody paused all of them, as in getExternalSources; null without an active source)}
     */
    public function getSitesOverview()
    {
        Piwik::checkUserHasSuperUserAccess();

        return (new UptimeReport())->overview();
    }

    /**
     * One thumbs vote under the uptime page (Feinwerk feedback kit). The Matomo server sends it to Feinwerk, never the
     * browser; nothing about the user, the website or its visitors. Off with [FeinwerkUptimeMonitor] feedback = 0.
     *
     * @param int $idSite the website the page shows (view access needed; not sent)
     * @param string $topic the question: only "page"
     * @param string $vote "up" or "down"
     * @return array {sent: bool}: false when switched off, in test mode, or within 10 seconds of the same vote
     */
    public function sendFeedback($idSite, $topic, $vote)
    {
        Piwik::checkUserIsNotAnonymous();
        $idSite = $this->viewableSite($idSite);
        $topic = $this->oneOf('topic', $topic, PluginFeedback::TOPICS);
        $vote = $this->oneOf('vote', $vote, ['up', 'down']);
        if (!PluginFeedback::enabled()) {
            return ['sent' => false];
        }
        $payload = PluginFeedback::payload(
            $topic,
            $vote,
            (string) PluginManager::getInstance()->getLoadedPlugin(PluginFeedback::PLUGIN)->getVersion(),
            Version::VERSION,
            (string) ($_SERVER['HTTP_USER_AGENT'] ?? ''),
            ScreenProps::language()
        );
        // one vote per user and question in 10 seconds, at most PluginFeedback::SERVER_CAP a minute per server
        $key = PluginFeedback::throttleOption(Piwik::getCurrentUserLogin(), $payload['topic']);
        if (time() - (int) Option::get($key) < 10) {
            return ['sent' => false];
        }
        $server = PluginFeedback::countVote((string) Option::get(PluginFeedback::SERVER_OPTION), time());
        if ($server === null) {
            return ['sent' => false];
        }
        Option::set($key, (string) time());
        Option::set(PluginFeedback::SERVER_OPTION, $server);

        return ['sent' => (new PluginFeedback())->send($payload)];
    }

    /**
     * Whether results checked from outside, reported by another plugin, are coming in (empty without such a plugin).
     * A source counts as delivering when active is true and reachedAt lies within the last 2 hours; only then do
     * getStatus, getCertificates and getSitesOverview include its results. Over HTTP Matomo cuts the list at 100 rows unless
     * the request names filter_limit (-1 = all rows). Users with admin access to a website (or super users) get every
     * source; other users only the one that delivers, without settingsUrl, alerts, resultsAt, firstAddresses and
     * pausedUntil (null, false, null, [], null), as the screens show it; anonymous users none (an error).
     *
     * @return array list of {name: string, active: bool (licensed and delivering), reachedAt: ISO time|null (when it
     *               last reached its service, also to send settings), settingsUrl: string|null (its settings page,
     *               relative to Matomo), alerts: bool (it sends alerts for outages itself; false when it does not say),
     *               resultsAt: ISO time|null (when its latest results arrived; null before the first ones or when it
     *               does not say), firstAddresses: list of string (the IP addresses its service checks from first,
     *               IPv4 first, at most 4; a website that blocks them is reached only through the service's second
     *               address, the note source_blocked of getStatus; empty when the source does not say), pausedUntil:
     *               ISO time|null (until when somebody paused all of its alerts, e.g. for planned work; a time that is
     *               over means no pause. alerts stays true meanwhile. null when they are not paused, only those of some
     *               websites are, or the source does not say)}
     */
    public function getExternalSources()
    {
        Piwik::checkUserHasSomeViewAccess();
        Piwik::checkUserIsNotAnonymous();
        $sources = ExternalResults::sources();
        if (Piwik::isUserHasSomeAdminAccess()) {
            return $sources;
        }
        $active = ExternalResults::activeOf($sources, time());

        $hidden = ['settingsUrl' => null, 'alerts' => false, 'resultsAt' => null, 'firstAddresses' => [], 'pausedUntil' => null];

        return $active === null ? [] : [$hidden + $active];
    }

    /**
     * The cron part of getStatus: IntervalTracker::cronState() (as ScreenProps gives the screens), the latest run and
     * the cron line of the admin page and the System Check (CronLine).
     *
     * @return array{active: bool, lastRunAt: ?string, intervalSeconds: ?int, line: string}
     */
    private function cron(): array
    {
        $tracker = new IntervalTracker();
        $state = $tracker->cronState(time());
        $last = $tracker->lastRun();

        return [
            'active' => $state['active'],
            'lastRunAt' => $last === null ? null : UptimeReport::iso($last),
            'intervalSeconds' => $state['intervalSeconds'],
            'line' => CronLine::line(),
        ];
    }

    /**
     * Checks a website's targets (idSite 0: Matomo's own) and stores the results, for the callers that checked the access.
     *
     * @return array{locked: bool, results: list<array>} as checkNow documents it
     */
    private function check(int $idSite): array
    {
        return $this->checked($idSite, $this->runNow($idSite));
    }

    private function runNow(int $idSite): RunReport
    {
        $report = CheckRunner::create(25)->run('now', $idSite);
        // a run that held the lock checked nothing: that costs no minute (two clicks at once: the lock keeps one out)
        if (!$report->locked) {
            Option::set(self::OPTION_NOW_PREFIX . $idSite, (string) time());
        }

        return $report;
    }

    /** @return array{locked: bool, results: list<array>} what a run of runNow() found, as checkNow documents it */
    private function checked(int $idSite, RunReport $report): array
    {
        // after the run: on the very first one, the run itself creates the default targets
        $targets = [];
        foreach ((new TargetStore())->forSite($idSite) as $target) {
            $targets[$target->id] = $target;
        }
        $results = [];
        $notes = NoteAccess::forSite($idSite);
        foreach ($report->results as $result) {
            $target = $targets[$result->idTarget] ?? null;
            $results[] = [
                'targetKey' => $target !== null ? $target->key : (string) $result->idTarget,
                'outcome' => $result->outcome,
                'error' => $result->error,
                'note' => $target !== null ? $notes->note($target, $result->note) : null,
                'httpStatus' => $result->status,
                'responseMs' => (int) ($result->timings['total'] ?? 0),
            ];
        }

        return ['locked' => $report->locked, 'results' => $results];
    }

    private function viewableSite($idSite): int
    {
        $idSite = $this->wholeNumber('idSite', $idSite, 0, PHP_INT_MAX);
        if ($idSite === 0) {
            // Matomo's own health: logged-in users with view access, never anonymous visitors of a public dashboard
            Piwik::checkUserIsNotAnonymous();
            Piwik::checkUserHasSomeViewAccess();
            return 0;
        }
        Piwik::checkUserHasViewAccess($idSite);
        $this->existingSite($idSite);

        return $idSite;
    }

    private function writableSite($idSite, bool $instanceAllowed = true): int
    {
        $idSite = $this->wholeNumber('idSite', $idSite, $instanceAllowed ? 0 : 1, PHP_INT_MAX);
        if ($idSite === 0) {
            Piwik::checkUserHasSuperUserAccess();
            return 0;
        }
        Piwik::checkUserHasAdminAccess($idSite);
        $this->existingSite($idSite);

        return $idSite;
    }

    private function existingSite(int $idSite): void
    {
        try {
            new Site($idSite);
        } catch (\Throwable $e) {
            throw $this->error(Piwik::translate('FeinwerkUptimeMonitor_ErrorSiteUnknown', [$idSite]));
        }
    }

    private function target(int $idSite, $targetKey): Target
    {
        $key = $this->targetKey($targetKey);
        $target = (new TargetStore())->get($idSite, $key);
        if ($target === null || ($target->kind === Kind::PROCESSING && $idSite !== 0)) {
            throw $this->error(Piwik::translate('FeinwerkUptimeMonitor_ErrorTargetUnknown', [$key]));
        }

        return $target;
    }

    /**
     * A target the write methods may change: one getTargets lists. The tracker's processing time and retired targets
     * are unknown here (their history would go with a deletion; a retired one would be checked again).
     */
    private function listedTarget(int $idSite, $targetKey): Target
    {
        $key = $this->targetKey($targetKey);
        $target = (new TargetStore())->listed($idSite, $key);
        if ($target === null) {
            throw $this->error(Piwik::translate('FeinwerkUptimeMonitor_ErrorTargetUnknown', [$key]));
        }

        return $target;
    }

    /** The target key as text; a wrongly typed value (an array) is that parameter's bad input, naming it. */
    private function targetKey($value): string
    {
        if (!is_scalar($value) && $value !== null) {
            throw $this->badParameter(new InvalidParameter('targetKey', Params::text($value), ['a key from getTargets']));
        }

        return Params::text($value);
    }

    private function range(UptimeReport $report, int $idSite, $period, $date, $timezoneOf = 0, bool $cutAtNow = true): array
    {
        $period = $this->oneOf('period', $period, UptimeReport::PERIODS);
        $timezoneOf = $idSite === 0 ? $this->wholeNumber('timezoneOf', $timezoneOf, 0, PHP_INT_MAX) : 0;
        if ($timezoneOf > 0) {
            Piwik::checkUserHasViewAccess($timezoneOf);
            $this->existingSite($timezoneOf);
        }
        try {
            return $report->range($idSite, $period, Params::text($date), $timezoneOf, $cutAtNow);
        } catch (\Throwable $e) {
            throw $this->error(Piwik::translate('FeinwerkUptimeMonitor_ErrorParameterNotAllowed',
                ['date', Params::text($date), 'YYYY-MM-DD, today, yesterday, YYYY-MM-DD,YYYY-MM-DD, lastN']));
        }
    }

    /** HTTP 400 naming 'period' for a period longer than this many days; a clock change makes a local day up to 2 h longer */
    private function atMostDays(array $range, int $days): void
    {
        if ($range['to'] - $range['from'] > $days * 86400 + UptimeReport::CLOCK_CHANGE) {
            throw $this->error(Piwik::translate('FeinwerkUptimeMonitor_ErrorPeriodTooLong', ['period', $days]));
        }
    }

    private function oneOf(string $name, $value, array $allowed): string
    {
        try {
            return Params::oneOf($name, $value, $allowed);
        } catch (InvalidParameter $e) {
            throw $this->badParameter($e);
        }
    }

    private function wholeNumber(string $name, $value, int $min, int $max): int
    {
        try {
            return Params::wholeNumber($name, $value, $min, $max);
        } catch (InvalidParameter $e) {
            throw $this->badParameter($e);
        }
    }

    private function flag(string $name, $value): bool
    {
        try {
            return Params::flag($name, $value);
        } catch (InvalidParameter $e) {
            throw $this->badParameter($e);
        }
    }

    /** a host name as the setting takes it, in lower case; a wrongly typed value (an array) is bad input too */
    private function loginHost($value): string
    {
        $host = Params::text($value);
        if (!is_scalar($value) || !LoginHost::isHost($host)) {
            throw $this->badParameter(new InvalidParameter('host', $host, [LoginHost::FORM]));
        }

        return strtolower($host);
    }

    private function url($value, string $kind): string
    {
        // Matomo escapes every API parameter as HTML ("&" arrives as "&amp;"): the address is stored and checked as typed
        $value = is_string($value) ? Common::unsanitizeInputValue($value) : $value;
        try {
            return in_array($kind, [Kind::TRACKER, Kind::JS, Kind::PROXY, Kind::CONTAINER], true)
                ? Params::bareUrl('url', $value)
                : Params::url('url', $value);
        } catch (InvalidParameter $e) {
            throw $this->badParameter($e);
        }
    }

    private function badParameter(InvalidParameter $e): \Exception
    {
        $message = $e->allowed !== []
            ? Piwik::translate('FeinwerkUptimeMonitor_ErrorParameterNotAllowed', [$e->parameter, $e->value, implode(', ', $e->allowed)])
            : Piwik::translate('FeinwerkUptimeMonitor_ErrorParameterRange', [$e->parameter, $e->value, (string) $e->min, (string) $e->max]);

        return $this->error($message, $e);
    }

    /**
     * HTTP 400 with the message for scripts and AI clients. Matomo's own Ajax calls (force_api_session=1) keep
     * HTTP 200: Matomo 5 and 6 replace the message of any error status there with "Something went wrong".
     */
    private function error(string $message, ?\Throwable $previous = null, int $code = 400): \Exception
    {
        return Common::getRequestVar('force_api_session', 0, 'int') === 1
            ? new \Exception($message, 0, $previous)
            : new BadRequest($message, $code, $previous);
    }

    /**
     * Suggestions found on websites: a website's own (idSite > 0), or Matomo's from every website (idSite 0, super
     * users), without duplicates and without the addresses that its targets have already.
     *
     * @param Target[] $listed the targets of $idSite
     */
    private static function suggestionsFor(int $idSite, array $listed): array
    {
        $out = [];
        $suggestions = DetectionJob::suggestions();
        // found on a website that no longer exists: offered nowhere
        $existing = $suggestions === [] ? [] : array_flip(array_map('intval', (new SitesModel())->getSitesId()));
        foreach ($suggestions as $fromSite => $list) {
            if (!isset($existing[(int) $fromSite])) {
                continue;
            }
            foreach ((array) $list as $suggestion) {
                $for = (int) ($suggestion['idSite'] ?? -1);
                if ($for !== $idSite || ($idSite > 0 && (int) $fromSite !== $idSite)) {
                    continue;
                }
                // adopted or typed in since it was found: the next search leaves it out, until then this does
                foreach ($listed as $target) {
                    if ($target->kind === $suggestion['kind'] && TargetStore::sameAddress($target->url, (string) $suggestion['url'])) {
                        continue 2;
                    }
                }
                $out[$suggestion['key'] . '|' . $suggestion['url']] = [
                    'idSite' => $for, 'key' => (string) $suggestion['key'], 'kind' => (string) $suggestion['kind'], 'url' => (string) $suggestion['url'],
                ];
            }
        }

        return array_values($out);
    }

    private static function targetRow(Target $target, bool $withUrl): array
    {
        return [
            'targetKey' => $target->key,
            'kind' => $target->kind,
            'url' => $withUrl ? $target->url : null,
            'urlSource' => $target->urlSource,
            'enabled' => $target->enabled,
            'lastCheckedAt' => $target->lastCheckedAt !== null ? UptimeReport::iso((int) strtotime($target->lastCheckedAt . ' UTC')) : null,
        ];
    }

    /**
     * Matomo's own addresses as a reset brings them back (DefaultTargets::instanceUrls(), built from the settings as the
     * check runs build it); empty when they cannot be read.
     *
     * @return array<string, array{url: string, from: string}>
     */
    private static function resetUrls(): array
    {
        try {
            return DefaultTargets::fromSettings(new SystemSettings())->instanceUrls();
        } catch (\Throwable $e) {
            return [];
        }
    }

    /** what a new target needs to know: Matomo's host (a tracker on it is Matomo's own) */
    private static function extra(): array
    {
        $ui = (new TargetStore())->get(0, Kind::UI);

        return ['matomoHost' => (string) ($ui->extra['matomoHost'] ?? '')];
    }

    /**
     * @return string[]
     */
    private static function siteHosts(int $idSite): array
    {
        $hosts = [];
        foreach (\Piwik\Plugins\SitesManager\API::getInstance()->getSiteUrlsFromId($idSite) as $url) {
            $host = strtolower((string) parse_url((string) $url, PHP_URL_HOST));
            if ($host !== '') {
                $hosts[] = $host;
            }
        }

        return $hosts;
    }
}
