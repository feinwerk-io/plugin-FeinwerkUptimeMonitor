<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkUptimeMonitor;

use Piwik\Piwik;
use Piwik\Plugins\FeinwerkUptimeMonitor\Check\Thresholds;
use Piwik\Settings\FieldConfig;
use Piwik\Settings\Plugin\SystemSetting;

/**
 * Super user settings. The addresses of the three Matomo targets themselves are changed as targets (API `updateTarget`
 * with idSite 0), so that there is one write path per value.
 */
class SystemSettings extends \Piwik\Settings\Plugin\SystemSettings
{
    /** the heading: the name with spaces, the same in every language, never translated */
    public const TITLE = 'Feinwerk Uptime Monitor';

    public const DEFAULT_SLOW_TRACKER_MS = Thresholds::DEFAULT_SLOW_TRACKER_MS;
    public const DEFAULT_CERT_WARNING_DAYS = Thresholds::DEFAULT_CERT_WARNING_DAYS;

    /** @var SystemSetting */
    public $trackerBaseUrl;

    /** @var SystemSetting */
    public $loginHost;

    /** @var SystemSetting */
    public $allowPrivate;

    /** @var SystemSetting */
    public $slowTrackerMs;

    /** @var SystemSetting */
    public $certWarningDays;

    /**
     * Administration > Diagnostic > Uptime Monitor at the reset question of one of Matomo's own addresses, followed by
     * its kind (tracker or js): the admin page opens it once its list has loaded (vue/src/links.ts RESET_HASH, the same
     * form as Matomo's anchors "#/id").
     */
    public const RESET_LINK = 'index.php?module=FeinwerkUptimeMonitor&action=admin#/fwum-reset-';

    /**
     * The inline help of the setting "Tracker address" when the tracker or the JavaScript tracker was set by hand in
     * the check targets: one line per address, which kind is set by hand (the setting is not used for it), and the link
     * "Use the setting again" to its reset question on the admin page. HTML, as Matomo shows inline help (sanitized,
     * from 5.0.0 on). Only the plugin's own texts and a fixed link go in, never the address itself: Matomo's JSON
     * answer decodes HTML entities before the browser reads the HTML, so an escaped address (one a website's HTML can
     * suggest) would arrive as markup. The address shows in the check targets. Null without such an address. Matomo
     * builds the field only for the settings form and for saving, so the queries cost nothing elsewhere.
     */
    private static function trackerSetByHand(): ?string
    {
        try {
            $store = new Store\TargetStore();
            $lines = [];
            foreach ([Check\Kind::TRACKER, Check\Kind::JS] as $kind) {
                $target = $store->get(0, $kind);
                if ($target !== null && $target->enabled && $target->urlSource !== Store\TargetStore::SOURCE_DEFAULT) {
                    $name = Piwik::translate('FeinwerkUptimeMonitor_UiKind_' . $kind);
                    $again = Piwik::translate('FeinwerkUptimeMonitor_UiUseSettingAgain');
                    $state = Piwik::translate('FeinwerkUptimeMonitor_SettingTrackerBaseByHand', [$name]);
                    // the link's name with the address's kind: two such links are told apart, as on the admin page
                    $link = self::html(self::RESET_LINK . $kind);
                    $label = self::html(Piwik::translate('FeinwerkUptimeMonitor_UiUseSettingAgainFor', [$name]));
                    $lines[] = self::html($state) . ' <a href="' . $link . '" aria-label="' . $label . '">'
                        . self::html($again) . '</a>';
                }
            }
        } catch (\Throwable $e) {
            return null;
        }

        return $lines === [] ? null : implode('<br>', $lines);
    }

    /** the plugin's own text for HTML: also quotes, so it is safe inside an attribute */
    private static function html(string $text): string
    {
        return htmlspecialchars($text, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
    }

    protected function init()
    {
        $this->title = self::TITLE;

        $this->trackerBaseUrl = $this->makeSetting('trackerBaseUrl', '', FieldConfig::TYPE_STRING, function (FieldConfig $field) {
            $field->title = Piwik::translate('FeinwerkUptimeMonitor_SettingTrackerBase');
            $field->description = Piwik::translate('FeinwerkUptimeMonitor_SettingTrackerBaseHelp');
            // an address set by hand: its own line under the help, with the way back to the setting
            $field->inlineHelp = self::trackerSetByHand();
            $field->uiControl = FieldConfig::UI_CONTROL_URL;
            $field->validate = static function ($value): void {
                if (!Input\TrackerBase::isValid((string) $value)) {
                    throw new \Exception(Piwik::translate('FeinwerkUptimeMonitor_ErrorTrackerBase'));
                }
            };
        });

        $this->loginHost = $this->makeSetting('loginHost', '', FieldConfig::TYPE_STRING, function (FieldConfig $field) {
            $field->title = Piwik::translate('FeinwerkUptimeMonitor_SettingLoginHost');
            $field->description = Piwik::translate('FeinwerkUptimeMonitor_SettingLoginHostHelp');
            $field->uiControl = FieldConfig::UI_CONTROL_TEXT;
            $field->validate = static function ($value): void {
                $value = trim((string) $value);
                if ($value !== '' && !preg_match('/^[a-z0-9.-]+$/i', $value)) {
                    throw new \Exception(Piwik::translate('FeinwerkUptimeMonitor_ErrorHost'));
                }
            };
        });

        $this->allowPrivate = $this->makeSetting('allowPrivate', false, FieldConfig::TYPE_BOOL, function (FieldConfig $field) {
            $field->title = Piwik::translate('FeinwerkUptimeMonitor_SettingAllowPrivate');
            $field->description = Piwik::translate('FeinwerkUptimeMonitor_SettingAllowPrivateHelp');
            $field->uiControl = FieldConfig::UI_CONTROL_CHECKBOX;
        });

        $this->slowTrackerMs = $this->makeSetting('slowTrackerMs', self::DEFAULT_SLOW_TRACKER_MS, FieldConfig::TYPE_INT, function (FieldConfig $field) {
            $field->title = Piwik::translate('FeinwerkUptimeMonitor_SettingSlowTracker');
            $field->description = Piwik::translate('FeinwerkUptimeMonitor_SettingSlowTrackerHelp');
            $field->uiControl = FieldConfig::UI_CONTROL_TEXT;
            $field->validate = static function ($value): void {
                if (!is_numeric($value) || (int) $value < 50 || (int) $value > 60000) {
                    throw new \Exception(Piwik::translate('FeinwerkUptimeMonitor_ErrorRange', ['50', '60000']));
                }
            };
        });

        $this->certWarningDays = $this->makeSetting('certWarningDays', self::DEFAULT_CERT_WARNING_DAYS, FieldConfig::TYPE_INT, function (FieldConfig $field) {
            $field->title = Piwik::translate('FeinwerkUptimeMonitor_SettingCertWarning');
            $field->description = Piwik::translate('FeinwerkUptimeMonitor_SettingCertWarningHelp');
            $field->uiControl = FieldConfig::UI_CONTROL_TEXT;
            $field->validate = static function ($value): void {
                if (!is_numeric($value) || (int) $value < 4 || (int) $value > 90) {
                    throw new \Exception(Piwik::translate('FeinwerkUptimeMonitor_ErrorRange', ['4', '90']));
                }
            };
        });
    }
}
