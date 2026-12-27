<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\FeinwerkUptimeMonitor;

use Piwik\Menu\MenuAdmin;
use Piwik\Piwik;
use Piwik\Plugins\FeinwerkUptimeMonitor\ConnectorInstaller\ConnectorInstaller;

class Menu extends \Piwik\Plugin\Menu
{
    public function configureAdminMenu(MenuAdmin $menu)
    {
        $this->addConnectorInstaller($menu);

        // Diagnostic, after Matomo's "Tracking failures" and Feinwerk Sentinel
        if (Piwik::hasUserSuperUserAccess()) {
            $menu->addDiagnosticItem('FeinwerkUptimeMonitor_MenuTitle', $this->urlForAction('admin'), $order = 4);
        }
    }

    /**
     * Kit: "Feinwerk Plugins" > "Feinwerk Connector installieren" (or "aktivieren") for super users while the connector
     * is not active, once across all Feinwerk plugins, for the newest page (ConnectorInstaller::claim()). The connector's own entries take the
     * same section once it is active. Never breaks the menu.
     */
    private function addConnectorInstaller(MenuAdmin $menu): void
    {
        try {
            $env = ConnectorInstaller::environment();
            $state = ConnectorInstaller::decide($env);
            if ($state === ConnectorInstaller::HIDDEN) {
                return;
            }
            $older = ConnectorInstaller::claim();
            if ($older === null) {
                return;
            }
            if ($older !== '') {
                $menu->remove($older . '_ConnectorInstallerSection');
            }
            // the icon of the connector's own section. Matomo applies a section icon only when the section itself is
            // added as an entry (as PrivacyManager does): without it the left menu shows its default arrow.
            $menu->registerMenuIcon('FeinwerkUptimeMonitor_ConnectorInstallerSection', 'icon-marketplace');
            $menu->addItem('FeinwerkUptimeMonitor_ConnectorInstallerSection', null, [], 1);
            // for a linked folder the page offers no installation
            $name = $state === ConnectorInstaller::MANUAL && !empty($env['checkout'])
                ? 'FeinwerkUptimeMonitor_ConnectorInstallerTitle'
                : 'FeinwerkUptimeMonitor_ConnectorInstallerMenu';
            $menu->addItem(
                'FeinwerkUptimeMonitor_ConnectorInstallerSection',
                ConnectorInstaller::usableFiles($env) ? 'FeinwerkUptimeMonitor_ConnectorInstallerMenuActivate' : $name,
                $this->urlForAction('connectorInstaller'),
                1
            );
        } catch (\Throwable $e) {
            // an installer entry never breaks Matomo's menu
        }
    }
}
