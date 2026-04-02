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
    // Try to load icon, fallback to emoji if not found
    let iconPath = join(__dirname, '..', '..', 'resources', 'icons', 'tray-safe.png');

    if (app.isPackaged) {
      iconPath = join(process.resourcesPath, 'icons', 'tray-safe.png');
    }

    try {
      this.tray = new Tray(iconPath);
    } catch (err) {
      console.log('TrayManager: icon not found, using default');
      // Create a 1x1 transparent image as fallback
      const { nativeImage } = require('electron');
      const emptyImage = nativeImage.createEmpty();
      this.tray = new Tray(emptyImage);
    }

    this.updateMenu();
    this.setupClick();

    console.log('TrayManager: created');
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

    let iconName = 'tray-safe.png';
    if (this.isKillSwitchActive) {
      iconName = 'tray-blocked.png';
    } else if (this.unreadCount > 0) {
      iconName = 'tray-alert.png';
    }

    let iconPath = join(__dirname, '..', '..', 'resources', 'icons', iconName);
    if (app.isPackaged) {
      iconPath = join(process.resourcesPath, 'icons', iconName);
    }

    try {
      this.tray.setImage(iconPath);
    } catch (err) {
      console.error('Failed to update tray icon:', err);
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
