import { Tray, Menu, BrowserWindow, app } from 'electron';
import { join } from 'path';
import { Alert } from '../shared/types';

export class TrayManager {
  private tray: Tray | null = null;
  private popupWindow: BrowserWindow | null = null;
  private unreadCount = 0;
  private isKillSwitchActive = false;
  private onToggleKillSwitch: (active: boolean) => void = () => {};
  private onViewEvents: () => void = () => {};
  private onQuit: () => void = () => {};

  constructor(private onToggleKillSwitch_: (active: boolean) => void,
              private onViewEvents_: () => void,
              private onQuit_: () => void) {
    this.onToggleKillSwitch = onToggleKillSwitch_;
    this.onViewEvents = onViewEvents_;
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
    if (!alert.read) {
      this.unreadCount++;
    }
    this.updateIcon();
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

    const menu = Menu.buildFromTemplate([
      {
        label: `SentinelTray — ${status}`,
        enabled: false
      },
      { type: 'separator' },
      {
        label: `View Events (${this.unreadCount} unread)`,
        click: () => this.onViewEvents()
      },
      {
        label: killSwitchLabel,
        click: () => {
          this.onToggleKillSwitch(!this.isKillSwitchActive);
        }
      },
      {
        label: 'Settings',
        click: () => {
          // TODO: Open settings window
        }
      },
      { type: 'separator' },
      {
        label: 'Quit',
        click: () => this.onQuit()
      }
    ]);

    this.tray.setContextMenu(menu);
  }

  private setupClick(): void {
    if (!this.tray) return;
    this.tray.on('click', () => {
      this.onViewEvents();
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
