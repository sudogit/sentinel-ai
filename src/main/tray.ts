import { Tray, Menu, BrowserWindow, app } from 'electron';
import { join } from 'path';
import { Alert } from '../shared/types';

export class TrayManager {
  private tray: Tray | null = null;
  private popupWindow: BrowserWindow | null = null;
  private unreadCount = 0;
  private isKillSwitchActive = false;
  private alerts: Alert[] = [];
  private onToggleKillSwitch: (active: boolean) => void = () => {};
  private onQuit: () => void = () => {};

  constructor(private onToggleKillSwitch_: (active: boolean) => void,
              private onViewEvents_: () => void,
              private onQuit_: () => void) {
    this.onToggleKillSwitch = onToggleKillSwitch_;
    this.onQuit = onQuit_;
  }

  create(): void {
    // Create a simple 1x1 transparent image as base
    const { nativeImage } = require('electron');
    const img = nativeImage.createEmpty();

    this.tray = new Tray(img);

    // Set title to make it visible in menu bar (since image doesn't work well)
    this.tray.setTitle('🛡️');

    this.updateMenu();
    this.setupClick();

    console.log('TrayManager: created with title indicator');
  }

  updateAlert(alert: Alert): void {
    // Add to front of alerts list
    this.alerts.unshift(alert);
    // Keep only last 10 alerts
    if (this.alerts.length > 10) {
      this.alerts = this.alerts.slice(0, 10);
    }

    if (!alert.read) {
      this.unreadCount++;
    }
    this.updateIcon();
    this.updateMenu();
  }

  setAlerts(alerts: Alert[]): void {
    this.alerts = alerts.slice(0, 10);
    this.updateMenu();
  }

  toggleKillSwitch(active: boolean): void {
    this.isKillSwitchActive = active;
    this.updateIcon();
    this.updateMenu();
  }

  private updateIcon(): void {
    if (!this.tray) return;

    // Update title to show status
    let title = '🛡️';
    if (this.isKillSwitchActive) {
      title = '🚫';
    } else if (this.unreadCount > 0) {
      title = '⚠️';
    }

    try {
      this.tray.setTitle(title);
    } catch (err) {
      console.error('Failed to update tray title:', err);
    }
  }

  private updateMenu(): void {
    if (!this.tray) return;

    const status = this.isKillSwitchActive ? 'BLOCKED' : 'Active';
    const killSwitchLabel = this.isKillSwitchActive ? 'Disable Kill Switch' : 'Enable Kill Switch';

    const template: any[] = [
      {
        label: `SentinelTray — ${status}`,
        enabled: false
      },
      { type: 'separator' }
    ];

    // Add recent alerts to menu
    if (this.alerts.length > 0) {
      template.push({
        label: `📋 Recent Alerts (${this.alerts.length})`,
        enabled: false
      });

      this.alerts.slice(0, 5).forEach((alert) => {
        const icon = this.getSeverityIcon(alert.severity);
        const time = new Date(alert.timestamp).toLocaleTimeString();
        const source = this.getAlertSource(alert.details);

        template.push({
          label: `${icon} ${alert.type}`,
          sublabel: `${source} @ ${time}`,
          submenu: [
            {
              label: '📝 Details',
              enabled: false
            },
            {
              label: `Type: ${alert.type}`,
              enabled: false
            },
            {
              label: `Severity: ${alert.severity.toUpperCase()}`,
              enabled: false
            },
            {
              label: `Time: ${new Date(alert.timestamp).toLocaleString()}`,
              enabled: false
            },
            { type: 'separator' },
            {
              label: `📍 Source: ${source}`,
              enabled: false
            },
            {
              label: `ℹ️ ${alert.message}`,
              enabled: false
            },
            ...(alert.details.pattern ? [
              {
                label: `🔍 Pattern: ${alert.details.pattern}`,
                enabled: false
              }
            ] : []),
            ...(alert.details.url ? [
              {
                label: `🔗 URL: ${alert.details.url.substring(0, 50)}${alert.details.url.length > 50 ? '...' : ''}`,
                enabled: false
              }
            ] : []),
            ...(alert.details.domain ? [
              {
                label: `🌐 Domain: ${alert.details.domain}`,
                enabled: false
              }
            ] : [])
          ]
        });
      });

      template.push({ type: 'separator' });
    } else {
      template.push({
        label: '✅ No alerts',
        enabled: false
      });
      template.push({ type: 'separator' });
    }

    template.push(
      {
        label: killSwitchLabel,
        click: () => {
          this.onToggleKillSwitch(!this.isKillSwitchActive);
        }
      },
      { type: 'separator' },
      {
        label: 'Quit',
        click: () => this.onQuit()
      }
    );

    const menu = Menu.buildFromTemplate(template);
    this.tray.setContextMenu(menu);
  }

  private getAlertSource(details: any): string {
    if (details.url) {
      try {
        const url = new URL(details.url);
        return url.hostname;
      } catch {
        return details.url.substring(0, 30);
      }
    }
    if (details.domain) return details.domain;
    if (details.path) return details.path.substring(0, 40);
    return 'Unknown';
  }

  private getSeverityIcon(severity: string): string {
    switch (severity) {
      case 'critical': return '🔴';
      case 'high': return '🟠';
      case 'medium': return '🟡';
      case 'info': return '🔵';
      default: return '⚪';
    }
  }

  private setupClick(): void {
    if (!this.tray) return;
    // Click to show menu - handled automatically by Electron
    this.tray.on('click', () => {
      // Menu will be shown automatically
    });
  }

  destroy(): void {
    if (this.tray) {
      this.tray.destroy();
      this.tray = null;
    }
  }

  resetUnreadCount(): void {
    this.unreadCount = 0;
    this.updateIcon();
    this.updateMenu();
  }
}
