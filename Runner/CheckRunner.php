<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkUptimeMonitor\Runner;

use Composer\CaBundle\CaBundle;
use Piwik\Config;
use Piwik\Container\StaticContainer;
use Piwik\Option;
use Piwik\Plugin\Manager;
use Piwik\Plugins\FeinwerkUptimeMonitor\Check\CheckResult;
use Piwik\Plugins\FeinwerkUptimeMonitor\Check\Kind;
use Piwik\Plugins\FeinwerkUptimeMonitor\Check\Outcome;
use Piwik\Plugins\FeinwerkUptimeMonitor\Check\ProbeResponse;
use Piwik\Plugins\FeinwerkUptimeMonitor\Check\ResponseClassifier;
use Piwik\Plugins\FeinwerkUptimeMonitor\Check\Target;
use Piwik\Plugins\FeinwerkUptimeMonitor\Http\AddressGuard;
use Piwik\Plugins\FeinwerkUptimeMonitor\Http\Capabilities;
use Piwik\Plugins\FeinwerkUptimeMonitor\Http\CertificateReader;
use Piwik\Plugins\FeinwerkUptimeMonitor\Http\GuardDecision;
use Piwik\Plugins\FeinwerkUptimeMonitor\Http\Prober;
use Piwik\Plugins\FeinwerkUptimeMonitor\Http\TrustFile;
use Piwik\Plugins\FeinwerkUptimeMonitor\Store\CheckStore;
use Piwik\Plugins\FeinwerkUptimeMonitor\Store\IncidentStore;
use Piwik\Plugins\FeinwerkUptimeMonitor\Store\Retention;
use Piwik\Plugins\FeinwerkUptimeMonitor\Store\RollupStore;
use Piwik\Plugins\FeinwerkUptimeMonitor\Store\StateStore;
use Piwik\Plugins\FeinwerkUptimeMonitor\Store\TargetStore;
use Piwik\Plugins\FeinwerkUptimeMonitor\SystemSettings;
use Piwik\Plugins\FeinwerkUptimeMonitor\Targets\DefaultTargets;
use Piwik\Plugins\FeinwerkUptimeMonitor\Targets\LoginHostOutage;
use Piwik\Plugins\FeinwerkUptimeMonitor\Targets\LoginHostSuggestion;
use Piwik\Plugins\SitesManager\Model as SitesModel;

/**
 * One run of the checks, used by the hourly task, the console command and "check now": sync the default targets, probe
 * the due ones within the time budget (least recently checked first), repeat failures once after 5 seconds, store
 * results, states and outages, note a gap after a long pause, roll up the touched hours, and once a day detect targets,
 * roll up days and delete old rows.
 */
final class CheckRunner
{
    public const DEFAULT_BUDGET = 60;
    public const LOCK_MARGIN = 120;
    /** a run refreshes its lock at most this often (seconds of the run's clock), not before every batch */
    public const LOCK_REFRESH_EVERY = 10;
    public const RETRY_DELAY = 5;
    /** quick runs (browser-triggered tasks) still retry once, after a short pause */
    public const QUICK_RETRY_DELAY = 1;
    public const OPTION_ROLLED_DAY = 'fw_uptimemonitor_rolled_day';
    /** missed days (and the processing time's missed hours) are rolled up later, as far back as the raw checks are kept */
    private const MAX_CATCH_UP_DAYS = 13;
    public const GAP_THRESHOLD = 7200;
    public const OPTION_DAILY = 'fw_uptimemonitor_daily_at';
    public const OPTION_SYNCED = 'fw_uptimemonitor_synced_at';
    /** DefaultTargets::inputs() at the last sync: a changed setting syncs at once */
    public const OPTION_SYNCED_INPUTS = 'fw_uptimemonitor_synced_inputs';
    /** the latest past hour (its start, unix time) rolled up by a run after it ended: done, no later run reads it again */
    public const OPTION_HOURS_ROLLED = 'fw_uptimemonitor_hours_rolled';
    /** seconds into an hour from which the previous one counts as complete (late samples of lagging clocks) */
    public const HOUR_SETTLED = 300;
    /** the hour (its start, unix time) of the last run that rolled up the processing time */
    public const OPTION_PROCESSING_HOUR = 'fw_uptimemonitor_processing_hour';
    /**
     * the PHP functions a run missed (comma separated) when results carried the note php_disabled; kept until a run
     * finds them all again
     */
    public const OPTION_PHP_DISABLED = 'fw_uptimemonitor_php_disabled';
    /** budget when Matomo's scheduled tasks may run inside a visitor's tracking request (browser-triggered archiving) */
    public const QUICK_BUDGET = 15;
    private const CERT_FALLBACKS_PER_RUN = 3;

    /**
     * @param \Closure(): float $clock microtime(true)
     * @param \Closure(int): void $sleep
     */
    public function __construct(
        private TargetStore $targets,
        private CheckStore $checks,
        private StateStore $states,
        private IncidentStore $incidents,
        private RollupStore $rollups,
        private Prober $prober,
        private ResponseClassifier $classifier,
        private DefaultTargets $defaults,
        private DetectionJob $detection,
        private Retention $retention,
        private IntervalTracker $interval,
        private ?RunLock $lock,
        private \Closure $clock,
        private \Closure $sleep,
        private int $budget = self::DEFAULT_BUDGET,
        private ?AddressGuard $guard = null,
        private int $retryDelay = self::RETRY_DELAY,
        private ?Capabilities $capabilities = null
    ) {
    }

    /**
     * Wires the runner from Matomo's settings and config.
     */
    /**
     * @param bool $quick a short run without the retry pause (browser-triggered scheduled tasks, which a visitor's
     *                    tracking request may wait for)
     */
    public static function create(?int $budget = null, bool $quick = false): self
    {
        $settings = new SystemSettings();
        $section = Config::getInstance()->FeinwerkUptimeMonitor;
        $guard = self::guard($settings);
        $targets = new TargetStore();
        $capabilities = self::capabilities();

        return new self(
            $targets,
            new CheckStore(),
            new StateStore(),
            new IncidentStore(),
            new RollupStore(),
            self::prober($guard),
            new ResponseClassifier(),
            DefaultTargets::fromSettings($settings),
            new DetectionJob($targets),
            new Retention(),
            new IntervalTracker(),
            new RunLock(),
            static fn(): float => microtime(true),
            // sleep, else usleep, else no pause: a disabled sleep would throw before the results are stored
            static function (int $seconds) use ($capabilities): void {
                Runtime::pause($capabilities, $seconds);
            },
            $quick ? self::QUICK_BUDGET
                : ($budget ?? max(10, (int) (is_array($section) ? ($section['run_budget_seconds'] ?? self::DEFAULT_BUDGET) : self::DEFAULT_BUDGET))),
            $guard,
            $quick ? self::QUICK_RETRY_DELAY : self::RETRY_DELAY,
            $capabilities
        );
    }

    /**
     * The guard from the settings: "Allow private addresses", and the config switch allowLoopbackForWebsites (websites
     * hosted on the Matomo server itself; off by default, because site admins could then probe the server).
     */
    public static function guard(?SystemSettings $settings = null): AddressGuard
    {
        $settings ??= new SystemSettings();
        $section = Config::getInstance()->FeinwerkUptimeMonitor;
        $allowPrivate = (bool) $settings->allowPrivate->getValue();
        $loopback = $allowPrivate && is_array($section) && !empty($section['allowLoopbackForWebsites']);

        return new AddressGuard($allowPrivate, null, $loopback, self::capabilities());
    }

    /**
     * The prober with Matomo's [proxy] settings and CA file (trust()).
     */
    public static function prober(AddressGuard $guard): Prober
    {
        $proxy = Config::getInstance()->proxy;
        [$caInfo, $systemRetry] = self::trust();

        return new Prober($guard, is_array($proxy) ? $proxy : [], self::userAgent(), 5000, 10000, 8, $caInfo, self::capabilities(), $systemRetry);
    }

    /**
     * The CA file of the checks, as Matomo's own curl requests take it (core Http::configCurlCertificate at 5.12.0
     * and 6.0.0): [General] custom_cacert_pem when set (a TLS-inspecting proxy, an internal CA), else Matomo's bundled
     * cacert.pem, so a server whose own trust store is missing or old still verifies; with the bundle a verification
     * that fails for a trust anchor problem (an issuer the bundle lacks, a self-signed certificate or root) is tried once
     * more with the server's trust store (TrustFile::secondTry()).
     *
     * @return array{0: ?string, 1: bool} the file (null: the server's trust store) and the second try
     */
    public static function trust(): array
    {
        $general = Config::getInstance()->General;
        $custom = is_array($general) ? (string) ($general['custom_cacert_pem'] ?? '') : '';
        $bundled = null;
        try {
            // composer/ca-bundle ships with Matomo (core/Http.php uses it); a build without it falls back
            $bundled = class_exists(CaBundle::class) ? CaBundle::getBundledCaBundlePath() : null;
        } catch (\Throwable $e) {
            $bundled = null;
        }

        return TrustFile::choose($custom, $bundled);
    }

    /**
     * The PHP functions there are, from Matomo's container (PHP's function_exists; tests put a host with disabled
     * functions there), and whether the checks may send requests at all (Matomo's internet features or the opt-in,
     * InternetAccess, read now).
     */
    public static function capabilities(): Capabilities
    {
        return StaticContainer::get(Capabilities::class)->withInternet(InternetAccess::checksAllowed());
    }

    /**
     * The User-Agent of every check: names the plugin and contains "Bot", so that Matomo's bot detection on a website
     * with server-side tracking does not count it as a visit.
     */
    public static function userAgent(): string
    {
        $version = '5';
        try {
            $version = (string) Manager::getInstance()->getLoadedPlugin('FeinwerkUptimeMonitor')->getVersion();
        } catch (\Throwable $e) {
            // keep the generic version
        }

        return 'Mozilla/5.0 (compatible; FeinwerkUptimeBot/' . $version . '; +https://plugins.feinwerk.io/en/plugins/FeinwerkUptimeMonitor)';
    }

    public function budget(): int
    {
        return $this->budget;
    }

    /**
     * The PHP functions the latest check run needed and did not find (function_exists said false: disabled in
     * php.ini's disable_functions, or not installed), e.g. ['curl_exec', 'curl_multi_exec']: the reason for its
     * results with the note php_disabled. Empty once a run had them all, and before the first run.
     *
     * @return string[]
     */
    public static function disabledPhpFunctions(): array
    {
        $names = explode(',', (string) Option::get(self::OPTION_PHP_DISABLED));

        return array_values(array_filter($names, static fn(string $name): bool => (bool) preg_match('/^[a-z0-9_]{1,64}$/', $name)));
    }

    /**
     * @param string $trigger task|command|now
     * @param int|null $onlyIdSite "check now" for one website (0: the Matomo targets); no daily work then
     */
    public function run(string $trigger, ?int $onlyIdSite = null): RunReport
    {
        if ($this->lock !== null && !$this->lock->acquire($this->budget + self::LOCK_MARGIN)) {
            return new RunReport(0, 0, true);
        }
        try {
            return $this->runLocked($trigger, $onlyIdSite);
        } finally {
            if ($this->lock !== null) {
                $this->lock->release();
            }
        }
    }

    private function runLocked(string $trigger, ?int $onlyIdSite): RunReport
    {
        $start = ($this->clock)();
        $deadline = $start + $this->budget;
        $nowTs = (int) $start;
        $checkedAt = gmdate('Y-m-d H:i:s', $nowTs);
        $previous = $this->checks->lastCheckAt();
        $interval = $this->interval->interval($nowTs);
        if ($onlyIdSite === null) {
            try {
                $this->retention->pruneSamples($this->samplesDoneBefore($nowTs));
            } catch (\Throwable $e) {
                // housekeeping: the checks go on, the end of the run tries again
            }
        }

        // Matomo's websites and containers change rarely: sync in the first run of each clock hour (Matomo's hourly task
        // comes earlier or later within its hour, depending on how long archiving takes), for "check now" of a website that has
        // no targets yet, and at once when a setting the defaults are made of changed (a login host saved for single
        // sign-on counts from the next check on)
        $synced = (int) Option::get(self::OPTION_SYNCED);
        $inputs = $this->defaults->inputs();
        if (intdiv($nowTs, 3600) !== intdiv($synced, 3600)
            || $inputs !== (string) Option::get(self::OPTION_SYNCED_INPUTS)
            || ($onlyIdSite !== null && $this->targets->forSite($onlyIdSite) === [])
        ) {
            $this->targets->syncDefaults($this->defaults->specs());
            Option::set(self::OPTION_SYNCED, (string) $nowTs);
            Option::set(self::OPTION_SYNCED_INPUTS, $inputs);
        }
        $due = $this->targets->due();
        if ($onlyIdSite !== null) {
            $due = array_values(array_filter($due, static fn(Target $t): bool => $t->idSite === $onlyIdSite));
        }
        $due = $this->withLiveRevisions($due);
        $byId = [];
        foreach ($due as $target) {
            $byId[$target->id] = $target;
        }

        // classify each result as it arrives and keep no bodies (memory); on the daily run, read the main pages of
        // the websites for the detection right away and keep only what was found
        $detect = $onlyIdSite === null && Option::get(self::OPTION_DAILY) !== gmdate('Y-m-d', $nowTs);
        // the main page by its key, which stays when its address was changed by hand
        $mainKeys = $detect ? $this->targets->mainKeys($this->defaults->mainKeys()) : [];
        $results = [];
        $pages = [];
        // the interface: the other host it ended on, if any (the latest answer counts, as for the result)
        $endedOn = [];
        $consume = function (Target $target, ProbeResponse $response) use (&$results, &$pages, &$endedOn, $detect, $checkedAt, $mainKeys): void {
            $results[$target->id] = $this->classifier->classify($target, $response, $checkedAt);
            if ($target->kind === Kind::UI) {
                $endedOn[$target->id] = ResponseClassifier::foreignHost($target, $response);
            }
            if ($detect && $target->kind === Kind::WEB && ($mainKeys[$target->idSite] ?? null) === $target->key
                && $response->status !== null && $response->status < 400 && $response->body !== ''
            ) {
                $pages[$target->idSite] = ['url' => $response->finalUrl, 'found' => $this->detection->read($response->body, $response->finalUrl)];
            }
        };
        // a slow batch (DNS, timeouts) must not let the lock expire while the run goes on. One UPDATE at most every
        // LOCK_REFRESH_EVERY seconds (on the sequential way a batch is one address), each with the whole lock time: a
        // refresh comes at most that much later than before each batch, far inside LOCK_MARGIN. acquire() set the lock
        // time at the start; a clock that went back refreshes at once.
        $refreshedAt = $start;
        $keepLock = function () use (&$refreshedAt): void {
            if ($this->lock === null) {
                return;
            }
            $now = ($this->clock)();
            if ($now - $refreshedAt >= self::LOCK_REFRESH_EVERY || $now < $refreshedAt) {
                $this->lock->refresh($this->budget + self::LOCK_MARGIN);
                $refreshedAt = $now;
            }
        };
        $this->prober->probeAll($due, $deadline, $consume, $keepLock);

        $failed = array_values(array_filter($due, static fn(Target $t): bool => isset($results[$t->id]) && $results[$t->id]->outcome === Outcome::DOWN));
        if ($failed && ($this->clock)() + $this->retryDelay < $deadline) {
            ($this->sleep)($this->retryDelay);
            $this->prober->probeAll($failed, $deadline, $consume, $keepLock);
        }
        $results = $this->withCertificateFallback($results, $byId, $deadline);
        // an address saved while this run checked the old one: that result is not the new address's, so it is neither
        // stored under it nor opens an outage there; a target switched off meanwhile gets none either
        $current = $this->targets->currentUrls(array_keys($results));
        $superseded = 0;
        foreach (array_keys($results) as $idTarget) {
            if (($current[$idTarget] ?? null) !== $byId[$idTarget]->url) {
                unset($results[$idTarget]);
                $superseded++;
            }
        }

        $list = array_values($results);
        $this->rememberDisabledFunctions($list);
        // the interface: a host a failed check ended on is remembered before its outage is stored, one it is up through only
        // after its outage has ended. So a run that breaks off in between never leaves an open outage beside a host that
        // no failed check ended on, and the next run would name a real outage for the missing login host
        $loginOutage = null;
        $upThrough = [];
        foreach (array_intersect_key($endedOn, $results) as $idTarget => $host) {
            $result = $results[$idTarget];
            $loginOutage = LoginHostOutage::endingWith($result, $host);
            if ($result->outcome === Outcome::UP) {
                $upThrough[] = [$host, $result->checkedAt];
            } elseif ($result->outcome === Outcome::DOWN) {
                // a check that could not tell leaves the host and its time: it is no failed check of an outage
                LoginHostSuggestion::remember($host, $result->checkedAt);
            }
        }
        $confirmed = $this->withConfirmedHints($list);
        $this->checks->insertMany($list, $interval);
        $list = $confirmed;
        $this->states->upsertMany($list, StateStore::LOCAL);
        $this->targets->markChecked($list);
        $this->incidents->apply($list);
        if ($loginOutage !== null) {
            LoginHostOutage::register($loginOutage, $nowTs);
        }
        foreach ($upThrough as [$host, $since]) {
            LoginHostSuggestion::remember($host, $since);
        }
        // nothing was sent (Matomo's internet features off, PHP functions disabled, a name that needs PHP intl, an
        // address the address check refuses, e.g. a name that moved to a private address): these addresses are no
        // longer checked, so an outage that was open ends instead of growing for as long as nothing is sent; at its
        // last failing check, never at this run's minute
        $stopped = array_values(array_map(static fn(CheckResult $r): int => $r->idTarget,
            array_filter($list, fn(CheckResult $r): bool => in_array($r->note, Outcome::NOTHING_SENT, true)
                || ($r->outcome === Outcome::NOT_CHECKABLE && $r->error === Outcome::BLOCKED)
                || $this->notSentThroughProxy($byId[$r->idTarget], $r))));
        $this->incidents->endAtLastFailure($stopped);

        if ($previous !== null) {
            $previousTs = (int) strtotime($previous . ' UTC');
            if ($nowTs - $previousTs > max(self::GAP_THRESHOLD, 2 * $interval)) {
                // the last check before the pause stands for two of its own run's intervals, as in the strips; this run's
                // interval is the hourly one after a pause of a cron that ran every minute
                $reach = 2 * ($this->checks->runIntervalAt($previous) ?? $interval);
                $this->incidents->recordGap(gmdate('Y-m-d H:i:s', $previousTs + $reach), $checkedAt);
            }
        }

        $hour = intdiv($nowTs, 3600) * 3600;
        $processing = $this->targets->processingTargetId();
        // the checks' hours come first: a run only looks back one hour for them, so a catch-up that fails or is killed run
        // after run must not keep them from being stored (the strips would lack the hours for good). The previous hour
        // once, by the first full run after it ended (its checks are all stored then: runs never overlap), the current
        // one in every run; "check now" only the current hour of the addresses it checked, the rest waits for the next
        // full run. Done only when the mark names exactly that hour: a mark from a clock that was ahead is no reason to
        // skip it
        $previousDone = (int) Option::get(self::OPTION_HOURS_ROLLED) === $hour - 3600;
        if ($onlyIdSite !== null) {
            $this->rollups->rollCheckHours(gmdate('Y-m-d H:i:s', $hour), gmdate('Y-m-d H:i:s', $hour + 3600), $interval,
                array_values(array_unique(array_map(static fn(CheckResult $r): int => $r->idTarget, $list))));
            $this->rollups->rollProcessingHours(gmdate('Y-m-d H:i:s', $hour - 3600), gmdate('Y-m-d H:i:s', $hour + 3600), $processing);
        } else {
            $this->rollups->rollHours(gmdate('Y-m-d H:i:s', $previousDone ? $hour : $hour - 3600), gmdate('Y-m-d H:i:s', $hour + 3600),
                $interval, $processing);
            // marked done only from a run some minutes into the new hour: a tracking server whose clock lags stores a
            // sample of the previous hour a little after it ended, and a day with an hour that missed one has no true value
            if (!$previousDone && $nowTs >= $hour + self::HOUR_SETTLED) {
                Option::set(self::OPTION_HOURS_ROLLED, (string) ($hour - 3600));
            }
        }
        $missed = $this->rollMissedProcessing($hour, $nowTs, $processing);
        if ($missed !== null) {
            $this->rollMissedProcessingDays($missed, $nowTs, $processing);
        }
        if ((int) Option::get(self::OPTION_PROCESSING_HOUR) !== $hour) {
            Option::set(self::OPTION_PROCESSING_HOUR, (string) $hour);
        }

        if ($onlyIdSite === null) {
            $this->daily($nowTs, $interval, $processing, $pages, $byId);
        }

        return new RunReport(count($results), count($due) - count($results) - $superseded, false, $list);
    }

    /**
     * Before when the tracker samples are no longer needed: a day past their days, and only those already rolled up,
     * into hours (the hour before the last processed one is rolled again) and into days (a day's median and 95 % value
     * come from all its samples, daily()), or too old for any catch-up (rollMissedProcessing(), daily()); the end of the
     * full run deletes the rest of their days.
     */
    private function samplesDoneBefore(int $nowTs): string
    {
        $hoursDone = intdiv((int) Option::get(self::OPTION_PROCESSING_HOUR), 3600) * 3600 - 3600;
        $rolledDay = (string) Option::get(self::OPTION_ROLLED_DAY);
        // the first day ever rolled up is the one two days back (daily())
        $daysDone = $rolledDay === ''
            ? intdiv($nowTs - Retention::SAMPLE_DAYS * 86400, 86400) * 86400
            : (int) strtotime($rolledDay . ' 00:00:00 UTC') + 86400;
        $neverRolled = (intdiv($nowTs, 86400) - self::MAX_CATCH_UP_DAYS) * 86400;

        return gmdate('Y-m-d H:i:s', min($nowTs - (Retention::SAMPLE_DAYS + 1) * 86400, max(min($hoursDone, $daysDone), $neverRolled)));
    }

    /**
     * The results as the screens, Sentinel and the API show them: that one of a host's IP addresses does not work counts
     * once two checks in a row found it, since a single connection can break off anywhere. The checks themselves are
     * stored with what they found, so the next run knows. (A failure of every address is tried again within the run.)
     *
     * @param CheckResult[] $results
     * @return CheckResult[]
     */
    private function withConfirmedHints(array $results): array
    {
        $hinted = static fn(?string $note): bool => in_array($note, Outcome::BROKEN_ADDRESS, true);
        $ids = array_values(array_map(static fn(CheckResult $r): int => $r->idTarget,
            array_filter($results, static fn(CheckResult $r): bool => $hinted($r->note))));
        if ($ids === []) {
            return $results;
        }
        $before = $this->checks->latestNotes($ids);

        return array_map(static fn(CheckResult $r): CheckResult => $hinted($r->note) && !$hinted($before[$r->idTarget] ?? null)
            ? new CheckResult($r->idTarget, $r->outcome, $r->error, null, $r->status, $r->timings, $r->certNotAfter, $r->checkedAt) : $r, $results);
    }

    /**
     * Whether nothing was sent for an address that goes through Matomo's proxy because the server has no address for its
     * name (an address it may not connect to is a refusal of the address check, which counts on every path). Like a
     * check that sends nothing at all, it says nothing more about an open outage. (A proxy that refuses the tunnel does
     * not count: the website may still be down.)
     */
    private function notSentThroughProxy(Target $target, CheckResult $result): bool
    {
        return $result->outcome === Outcome::NOT_CHECKABLE && $result->error === Outcome::DNS
            && $this->prober->usesProxyFor((string) parse_url($target->url, PHP_URL_HOST));
    }

    /**
     * The processing time of the hours before the previous one that no run has rolled up since they ended: from the
     * hour of the last run that rolled any up, which it saw only in part. All samples since then are still there,
     * however long ago it was: only the daily work of a run deletes any, after this. At most as far back as missed days
     * are stored (daily()). Without that hour (the first run ever, or the first one after the update) from the first
     * whole hour of the days the samples are kept, since an older version's Retention may have deleted a part of an
     * older one. A mark of its own: the latest check does not tell (no address switched on, a run that ended between
     * its checks and the roll-up). Nothing to do while the checks run at least hourly.
     *
     * One UTC day at a time (a large instance takes seconds for one), each marked when its hours are stored, so a catch-up
     * that dies (a time limit of the host) goes on where it stopped, and the run's lock is kept. Without a mark (two days
     * then) nothing is marked on the way, since the days from the first hour on are made anew (rollMissedProcessingDays()).
     *
     * @return int|null the first hour rolled up (its start, unix time), null when there was nothing to do
     */
    private function rollMissedProcessing(int $hour, int $nowTs, int $processing): ?int
    {
        $last = intdiv((int) Option::get(self::OPTION_PROCESSING_HOUR), 3600) * 3600;
        $from = $last > 0
            ? max($last, (intdiv($nowTs, 86400) - self::MAX_CATCH_UP_DAYS) * 86400)
            : intdiv($nowTs - Retention::SAMPLE_DAYS * 86400 + 3599, 3600) * 3600;
        for ($start = $from; $start < $hour - 3600; $start = $next) {
            $next = min($hour - 3600, (intdiv($start, 86400) + 1) * 86400);
            $this->rollups->rollProcessingHours(gmdate('Y-m-d H:i:s', $start), gmdate('Y-m-d H:i:s', $next), $processing);
            if ($last > 0) {
                Option::set(self::OPTION_PROCESSING_HOUR, (string) $next);
                $this->lock?->refresh($this->budget + self::LOCK_MARGIN);
            }
        }

        return $from < $hour - 3600 ? $from : null;
    }

    /**
     * The processing time's day rows that are stored already although their hours were only now rolled up: after the update
     * from a version that rolled up two hours a run the first run finds two days of them (later a day's row is stored when
     * all its hours are there, so there are none). With the row made anew it makes no difference whether this run or the
     * update 5.6.0, which recomputes the stored days from their hours, comes first.
     *
     * @param int $from the first hour rolled up
     */
    private function rollMissedProcessingDays(int $from, int $nowTs, int $processing): void
    {
        $first = gmdate('Y-m-d', $from);
        $rolled = (string) Option::get(self::OPTION_ROLLED_DAY);
        if ($rolled >= $first) {
            $next = gmdate('Y-m-d', (int) strtotime($rolled . ' UTC') + 86400);
            $this->rollups->rollProcessingDays($first, min($next, gmdate('Y-m-d', $nowTs)), $processing);
        }
    }

    /**
     * The reason for results that could not be checked because this PHP disables functions, named once (admin page,
     * getStatus): set by a run with a result with the note php_disabled, cleared only by a run that misses none of the
     * functions (Prober::missingFunctions()). A run without such results proves nothing: a "check now" of one website,
     * or only the due addresses, may need no lookup while another website's address still cannot be checked.
     *
     * @param CheckResult[] $results
     */
    private function rememberDisabledFunctions(array $results): void
    {
        $disabled = array_filter($results, static fn(CheckResult $r): bool => $r->note === Outcome::PHP_DISABLED);
        if ($disabled !== []) {
            Option::set(self::OPTION_PHP_DISABLED, implode(',', $this->prober->missingFunctions()));
        } elseif ($this->prober->missingFunctions() === [] && Option::get(self::OPTION_PHP_DISABLED) !== false) {
            Option::delete(self::OPTION_PHP_DISABLED);
        }
    }

    /**
     * The address whose certificate date is read: the first approved one; with a note that one address does not work, one
     * of the other family, since the date of a certificate nobody should see would stand for the website. Null when there
     * is none.
     */
    public static function certificateIp(GuardDecision $decision, ?string $note): ?string
    {
        if (!$decision->allowed || !in_array($note, Outcome::BROKEN_ADDRESS, true)) {
            return $decision->allowed ? $decision->ip : null;
        }
        $brokenIsIpv6 = in_array($note, [Outcome::IPV6_TLS, Outcome::IPV6_CONNECT], true);
        foreach ($decision->ips as $ip) {
            if (GuardDecision::isIpv6($ip) !== $brokenIsIpv6) {
                return $ip;
            }
        }

        return null;
    }

    /**
     * @param array<int, CheckResult> $results
     * @param array<int, Target> $byId
     * @return array<int, CheckResult>
     */
    private function withCertificateFallback(array $results, array $byId, float $deadline): array
    {
        // its own lookup and handshake: nothing of it while Matomo's internet features are off
        if ($this->guard === null || !$this->prober->internetAllowed()) {
            return $results;
        }
        $left = self::CERT_FALLBACKS_PER_RUN;
        foreach ($results as $id => $result) {
            if ($left <= 0 || ($this->clock)() + 6 > $deadline) {
                break;
            }
            $url = $byId[$id]->url;
            // also for a broken certificate (expired, self-signed): exactly then its date matters
            $tlsFailed = $result->error === Outcome::TLS;
            if ($result->certNotAfter !== null || ($result->outcome !== Outcome::UP && !$tlsFailed)
                || strncasecmp($url, 'https:', 6) !== 0 || $this->prober->usesProxyFor((string) parse_url($url, PHP_URL_HOST))
            ) {
                continue;
            }
            $left--;
            $decision = $this->guard->check($url, $byId[$id]->isInstanceAddress());
            $ip = self::certificateIp($decision, $result->note);
            if ($ip === null) {
                continue;
            }
            $date = CertificateReader::fromHandshake($decision->host, $ip, $decision->port,
                min(5.0, max(1.0, $deadline - ($this->clock)())), $this->capabilities);
            if ($date !== null) {
                $results[$id] = new CheckResult($result->idTarget, $result->outcome, $result->error, $result->note,
                    $result->status, $result->timings, $date, $result->checkedAt);
            }
        }

        return $results;
    }

    /**
     * Container targets get the revision that is live now (one query per run): a publish or rollback in Tag Manager
     * rewrites the file at once, the hourly sync would compare with the old one. A detected container that is no longer
     * published is retired; one set by hand is checked by its id only; defaults are retired by the hourly sync.
     *
     * @param Target[] $due
     * @return Target[]
     */
    private function withLiveRevisions(array $due): array
    {
        $containers = array_filter($due, static fn(Target $t): bool => $t->kind === Kind::CONTAINER && isset($t->extra['idContainer']));
        if ($containers === []) {
            return $due;
        }
        $live = $this->defaults->containers()->liveRevisions();
        if ($live === null) {
            return $due;
        }
        $out = [];
        $retire = [];
        foreach ($due as $target) {
            if ($target->kind !== Kind::CONTAINER || !isset($target->extra['idContainer'])) {
                $out[] = $target;
                continue;
            }
            $revision = $live[$target->idSite . '|' . $target->extra['idContainer']] ?? null;
            if ($revision !== null) {
                $out[] = $target->withExtra(['revision' => $revision] + $target->extra);
            } elseif ($target->urlSource === TargetStore::SOURCE_DETECTED) {
                $retire[] = $target->id;
            } else {
                $extra = $target->extra;
                unset($extra['revision']);
                $out[] = $target->withExtra($extra);
            }
        }
        $this->targets->retire($retire);

        return $out;
    }

    /**
     * @param array<int, array{url: string, found: \Piwik\Plugins\FeinwerkUptimeMonitor\Targets\DetectedTargets}> $pages
     * @param array<int, Target> $byId
     */
    private function daily(int $nowTs, int $interval, int $processing, array $pages, array $byId): void
    {
        $today = gmdate('Y-m-d', $nowTs);
        if (Option::get(self::OPTION_DAILY) === $today) {
            return;
        }
        // every day since the last one rolled up (a day without any run is not lost), at most as far back as raw checks;
        // the first run ever may find the tracking samples of the two days before
        $rolled = (string) Option::get(self::OPTION_ROLLED_DAY);
        $first = gmdate('Y-m-d', $nowTs - ($rolled === '' ? Retention::SAMPLE_DAYS : 1) * 86400);
        $earliest = gmdate('Y-m-d', $nowTs - self::MAX_CATCH_UP_DAYS * 86400);
        if ($rolled !== '' && $rolled < $today) {
            $first = max($earliest, gmdate('Y-m-d', (int) strtotime($rolled . ' UTC') + 86400));
        }
        // one day at a time (memory: a day of per-minute checks is the most read at once), each day marked when done, so
        // a failure resumes there, and one after it (the deletion below) does not read the day's checks and tracking
        // samples again every minute until it is gone
        for ($day = $first; $day < $today; $day = gmdate('Y-m-d', (int) strtotime($day . ' UTC') + 86400)) {
            $next = gmdate('Y-m-d', (int) strtotime($day . ' UTC') + 86400);
            $this->rollups->rollDays($day, $next, $interval, $processing);
            Option::set(self::OPTION_ROLLED_DAY, $day);
            // the lock too: after many days on a large instance the deletion takes as long as they did
            $this->lock?->refresh($this->budget + self::LOCK_MARGIN);
        }
        $this->retention->run(new \DateTimeImmutable('@' . $nowTs));
        // marked done only after the work: a failed day is tried again in the next run
        Option::set(self::OPTION_DAILY, $today);

        if ($pages) {
            $matomoHost = '';
            foreach ($byId as $target) {
                if ($target->idSite === 0 && isset($target->extra['matomoHost'])) {
                    $matomoHost = (string) $target->extra['matomoHost'];
                    break;
                }
            }
            $this->detection->run($pages, $matomoHost, self::siteHosts());
        }
    }

    /**
     * @return array<int, string[]> hosts of every website's URLs, one query
     */
    private static function siteHosts(): array
    {
        $hosts = [];
        try {
            foreach ((new SitesModel())->getAllKnownUrlsForAllSites() as $row) {
                $host = strtolower((string) parse_url((string) $row['url'], PHP_URL_HOST));
                if ($host !== '') {
                    $hosts[(int) $row['idsite']][] = $host;
                }
            }
        } catch (\Throwable $e) {
            return [];
        }

        return $hosts;
    }
}
