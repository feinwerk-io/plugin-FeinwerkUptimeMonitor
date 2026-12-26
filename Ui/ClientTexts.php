<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkUptimeMonitor\Ui;

/**
 * The texts the browser needs, by page. Matomo writes every client-side text into each page it renders, so they go
 * only where the plugin can show something: Visitors > Uptime, the dashboard widgets (CoreHome, Dashboard, Widgetize)
 * and the plugin's own administration page, which alone needs its own texts. A fixed list, so no page reads and
 * decodes the language file; every key of the screens' families (Ui, Cause_, Feedback, Support) belongs to one list.
 */
final class ClientTexts
{
    /** modules whose pages can show the uptime page or a widget */
    public const PAGE_MODULES = ['CoreHome', 'Dashboard', 'Widgetize'];

    public const ADMIN_MODULE = 'FeinwerkUptimeMonitor';

    /** keys without the plugin prefix used by the uptime page, the widgets, the target panel and the kit's parts */
    public const PAGE = [
        'Cause_blocked', 'Cause_connect', 'Cause_content', 'Cause_dns', 'Cause_http_status', 'Cause_login_host', 'Cause_maintenance',
        'Cause_protocol', 'Cause_proxy', 'Cause_redirect', 'Cause_stale_container', 'Cause_timeout', 'Cause_tls',
        'Cause_tracking_off', 'Cause_unknown', 'ErrorCheckNowTooSoon', 'ErrorTargetLimit', 'ErrorUrl',
        'FeedbackNo', 'FeedbackQuestion_page', 'FeedbackQuestionShort',
        'FeedbackThanks', 'FeedbackThanksDown', 'FeedbackThanksDownLink', 'FeedbackYes', 'PremiumTrial', 'PremiumTrialAdmin',
        'PremiumTrialAdminShort', 'PromoDismiss', 'SettingLoginHost', 'SettingSlowTracker', 'Support', 'SupportTitle',
        'UiAboveLimit', 'UiAboveLimitDaysMany', 'UiAboveLimitDaysOne', 'UiAboveLimitHoursMany', 'UiAboveLimitHoursOne',
        'UiAboveLimitPartlyMany', 'UiAboveLimitPartlyOne', 'UiAdd', 'UiAddKind', 'UiAddWeb', 'UiAddress',
        'UiAddressDown', 'UiAddressDownFromServer', 'UiAdminCannotCheckMany', 'UiAdminCannotCheckNamedMany',
        'UiAdminCannotCheckNamedOne', 'UiAdminContainersDownFromOutside', 'UiAdminContainersDownFromServer',
        'UiAdminContainersDownManyFromOutside', 'UiAdminContainersDownManyFromServer',
        'UiAdminContainersDownSeveralFromOutside', 'UiAdminContainersDownSeveralFromServer', 'UiAdminCurlMissingHint',
        'UiAdminInternetOffHint', 'UiAdminNotCheckableMany', 'UiAdminNotCheckableManyFromServer',
        'UiAdminNotCheckableNamedMany', 'UiAdminNotCheckableNamedManyFromServer', 'UiAdminNotCheckableNamedOne',
        'UiAdminNotCheckableNamedOneFromServer', 'UiAdminPhpDisabled', 'UiAdminPhpDisabledHint', 'UiAdopt', 'UiAllOff',
        'UiAllOffMatomo', 'UiAllOffSite', 'UiAllReachable', 'UiAllowPrivate', 'UiAnswerGroup', 'UiBrackets', 'UiCancel',
        'UiCannotCheckEitherMany', 'UiCannotCheckEitherOne', 'UiCannotCheckMany', 'UiCannotCheckOne', 'UiCause',
        'UiCertificate', 'UiCertificateDay', 'UiCertificateDays', 'UiCertificateExpired', 'UiCertificateValue',
        'UiChange', 'UiCheckBusy', 'UiCheckCountMany', 'UiCheckCountOne', 'UiCheckCountPart', 'UiCheckLater',
        'UiCheckNow', 'UiCheckTarget', 'UiChecksHourly', 'UiChecksOfServer', 'UiChecked', 'UiCheckedFromOutsideValue', 'UiCheckedFromServerValue',
        'UiChecking', 'UiClose', 'UiComma', 'UiContainerDownMany', 'UiContainerDownManyFromServer', 'UiContainerDownOne',
        'UiContainerDownOneFromServer', 'UiContainersCount', 'UiCopied', 'UiCopy', 'UiCopyLine', 'UiCountRange', 'UiCronPageHint', 'UiCronPageHintOutside', 'UiCronPageHintStale',
        'UiCronPageHintStaleOutside',
        'UiDateSpan', 'UiDays', 'UiDelete', 'UiDone', 'UiDuration', 'UiEarlierToday', 'UiEditTargets', 'UiEndpointTime',
        'UiEndpointTimeDays', 'UiEndpointTimeFigure', 'UiFirstCheck', 'UiFirstCheckLooking', 'UiFirstCheckRunning', 'UiFromBoth', 'UiFromOutside',
        'UiFromOutsidePart', 'UiFromOutsideShare', 'UiFromOutsideUntil', 'UiFromOutsideUntilDay', 'UiFromServer', 'UiGap', 'UiGroupReachable', 'UiHintAddress',
        'UiHintAddressNoAnswer', 'UiHintChangeAddress', 'UiHintHttpsOnly', 'UiHintSourceBlockedAllow',
        'UiHintSourceBlockedAllowBoth', 'UiHintSourceBlockedAllowMatomo', 'UiHintSourceBlockedCause',
        'UiHintSourceBlockedCauseBoth', 'UiHintSourceBlockedCauseMatomo', 'UiHintSourceBlockedMany',
        'UiHintSourceBlockedMarker', 'UiHintSourceBlockedOne', 'UiHintSwitchHttps',
        'UiHours',
        'UiHoursGone', 'UiHoursMinutes', 'UiInThisPeriod', 'UiInternetOff', 'UiInternetOffNeutral', 'UiKind_container',
        'UiKind_js', 'UiKind_proxy', 'UiKind_tracker', 'UiKind_ui', 'UiKind_web', 'UiLegendLimit', 'UiLegendP95',
        'UiLegendTracker', 'UiLoadFailed', 'UiLoadSlow', 'UiLoading', 'UiLoginHostConfirm', 'UiLoginHostElse', 'UiLoginHostFixed', 'UiLoginHostInUse', 'UiLoginHostMissing', 'UiLoginHostMissingOf', 'UiLoginHostOutage', 'UiLoginHostOutageClear',
        'UiLoginHostOutageCleared', 'UiLoginHostOutageClearing', 'UiLoginHostOutageGone', 'UiLoginHostOutageInList', 'UiLoginHostOutageMoved', 'UiLoginHostOutageQuestion', 'UiLoginHostOutageQuestionShort', 'UiLoginHostOutageSpan', 'UiLoginHostPending', 'UiLoginHostQuestion', 'UiLoginHostSaved', 'UiMatomo', 'UiMatomoTarget', 'UiMeasured', 'UiMeasuredSince', 'UiMeasuredSinceDay',
        'UiMedianDaysMeasured', 'UiMedianDaysShown', 'UiMedianHoursMeasured', 'UiMedianHoursShown', 'UiMedianLastHour',
        'UiMinutes', 'UiNoAddress', 'UiNoAddressAdd', 'UiNoAddressState', 'UiNoOutages', 'UiNoRecentCheck', 'UiNoRecentCheckShort', 'UiNoWayBack',
        'UiNotCheckable', 'UiNotCheckableCause',
        'UiNotCheckableEither', 'UiNotCheckableFromOutside', 'UiNotCheckableFromOutsideWhy', 'UiNotCheckableFromServer',
        'UiNotCheckableFromServerCause', 'UiNotCheckableHelp', 'UiNotCheckableMany', 'UiNotCheckableManyFromServer',
        'UiNotCheckableManyFromServerCause', 'UiNotCheckableNeedsIntl', 'UiNotCheckableNeedsIntlHint',
        'UiNotCheckableOne', 'UiNotCheckableOneFromServer', 'UiNotCheckableOneFromServerCause',
        'UiNotCheckableOutsideHelp', 'UiNotCheckableSettings', 'UiNotCheckableShort', 'UiNotCheckableTooLarge',
        'UiNotChecked', 'UiNotCheckedFromOutside', 'UiNotMeasured', 'UiNotMeasuredYet', 'UiNotReachable',
        'UiNotReachableFromOutside', 'UiNotReachableFromServer', 'UiNow', 'UiNowChecked', 'UiNowHintMany',
        'UiNowHintOne', 'UiNowNotCheckableMany', 'UiNowNotCheckableOne', 'UiNowTracker', 'UiOff', 'UiOn', 'UiOngoing',
        'UiOpenDay', 'UiOpenPage', 'UiOutageAtLeast', 'UiOutageOpenThen', 'UiOutages', 'UiOutagesNotMeasured', 'UiOutagesOf', 'UiOutagesOfAtLeast',
        'UiOutsidePaused', 'UiOutsidePausedSince', 'UiOutsideReasonBlocked', 'UiOutsideReasonProtected', 'UiOutsideReasonTooLarge',
        'UiOutsideSettings', 'UiPartOfWhole', 'UiPartlyDownMany', 'UiPartlyDownManyFromOutside',
        'UiPartlyDownManyFromServer', 'UiPartlyDownOne', 'UiPartlyDownOneFromOutside', 'UiPartlyDownOneFromServer',
        'UiPartlyReachable', 'UiPastNoOutage', 'UiPastNotMeasured', 'UiPastNotMeasuredStart', 'UiPastOnlyOutside',
        'UiPastOutageOne', 'UiPastOutagesAtLeast', 'UiPastOutagesMany', 'UiProReports', 'UiProReportsGap',
        'UiQueuedTracking', 'UiReachable',
        'UiRemoveConfirm', 'UiReset', 'UiResetConfirm', 'UiResetConfirmOff', 'UiResetConfirmTracker',
        'UiResetConfirmTrackerOff', 'UiResetToMatomo', 'UiResetToMatomoOff', 'UiResetToSetting', 'UiResetToSettingOff',
        'UiRequestCountMany',
        'UiRequestCountOne', 'UiRequestFailed', 'UiResponse',
        'UiResponseTime', 'UiResponseTimeDays', 'UiRetry', 'UiSaveAndCheck', 'UiSaveAndClose', 'UiShortCauseChecksOff', 'UiShortCauseInternetOff',
        'UiShortCauseNeedsIntl', 'UiShortCausePhpDisabled', 'UiShowInOutageList', 'UiShowMore', 'UiSince', 'UiSinceDay',
        'UiSourceOutside',
        'UiSourceServer', 'UiSource_default', 'UiSource_detected', 'UiSource_manual', 'UiStart', 'UiStripCell', 'UiStripCellChecks',
        'UiStripCellFuture', 'UiStripCellNoCheck', 'UiStripCellNone', 'UiStripDays', 'UiStripHours', 'UiSuggestions', 'UiSwitchFailed',
        'UiTargetsLoadFailed', 'UiTargetsRefreshFailed', 'UiTargetsTitle', 'UiTargetsTitleOf', 'UiThisWebsite',
        'UiTimeSpan', 'UiTooLargeToCheck', 'UiTrackerCell', 'UiTrackerCellBeside', 'UiTrackerCellDown',
        'UiTrackerCellNone', 'UiTrackerProcessing', 'UiTrackerRow', 'UiTrackerRowChecks', 'UiTrackerRowProcessing',
        'UiUptime', 'UiUptimeMatomo', 'UiUptimeWebsite', 'UiUrl', 'UiUrlNoLogin', 'UiUrlNoParameters', 'UiUrlNoSpaces', 'UiUrlPort',
        'UiUrlTooLong',
        'UiUtcDay', 'UiValueFromOutside', 'UiValueFromServer',
        'UiWhat', 'UiWhy',
    ];

    /** keys only the administration page uses (AdminPage, AdminStatus) */
    public const ADMIN = [
        'MenuTitle', 'UiAdminContainersDown', 'UiAdminContainersDownMany', 'UiAdminContainersDownSeveral',
        'UiAdminFirstCheckRest', 'UiAdminHttpsRedirect', 'UiAdminHttpsRedirectHint', 'UiAdminHttpsTrackerAddress', 'UiAdminIntro',
        'UiAdminIntroOutside', 'UiAdminSetByHand', 'UiAdminNotCheckableHelp', 'UiAdminTransportCurlExec',
        'UiAdminTransportStreams', 'UiAlertsFromPro', 'UiAlertsFromProPaused', 'UiAlertsFromSentinel', 'UiAlertsFromTwo',
        'UiAlertsWhoGets', 'UiChecksAndAlerts', 'UiCronActive', 'UiCronActiveMinute', 'UiCronHelp', 'UiCronHelpNoAlerts',
        'UiCronInternetOff', 'UiCronSentinelLate', 'UiCronServer', 'UiCronServerHourly', 'UiCronServerMinute', 'UiCronServerOnly',
        'UiCronSetUp', 'UiCronSetUpHelp', 'UiCronSetUpHelpAlone', 'UiEditTargetsOf',
        'UiHide', 'UiLastCheck', 'UiOutsideActiveFirst', 'UiOutsideActiveFirstNoResults', 'UiOutsideAlerts', 'UiOutsideAlertsNobody', 'UiOutsideAlertsPaused', 'UiOwnOutage', 'UiSentinelActive',
        'UiSentinelFacts', 'UiSentinelFactsWebsites', 'UiSentinelInactive', 'UiSentinelLink', 'UiSentinelMissing', 'UiSentinelOld',
        'UiSentinelPluginsLink', 'UiSettings', 'UiShow', 'UiSiteName', 'UiStatus', 'UiUseSettingAgain',
        'UiUseSettingAgainFor',
    ];

    /**
     * @param string $module the module of the page Matomo renders (Piwik::getModule())
     * @return string[] full translation keys for that page, none for pages that show nothing of the plugin
     */
    public static function keys(string $module): array
    {
        if ($module === self::ADMIN_MODULE) {
            $keys = array_merge(self::PAGE, self::ADMIN);
        } elseif (in_array($module, self::PAGE_MODULES, true)) {
            $keys = self::PAGE;
        } else {
            return [];
        }

        return array_map(static fn(string $key): string => 'FeinwerkUptimeMonitor_' . $key, $keys);
    }
}
