import { app, BrowserWindow, ipcMain } from 'electron';
import { join } from 'path';
import { PipelockManager } from './pipelock-manager';
import { FileWatcher } from './file-watcher';
import { ProcessMonitor } from './process-monitor';
import { WebhookServer } from './webhook-server';
import { AlertEngine } from './alert-engine';
import { TrayManager } from './tray';
import { setupShellProxy } from './shell-setup';
import { showAlertNotification } from './notifications';
import Store from 'electron-store';

let pipelockManager: PipelockManager;
let fileWatcher: FileWatcher;
let processMonitor: ProcessMonitor;
let webhookServer: WebhookServer;
let alertEngine: AlertEngine;
let trayManager: TrayManager;
let eventWindow: BrowserWindow | null = null;
let isKillSwitchActive = false;

const store = new Store();
const userData = app.getPath('userData');
const configPath = join(userData, 'pipelock.yaml');

async function initialize() {
  console.log('🚀 Starting SentinelTray...');

  // Create pipelock config if it doesn't exist
  const fs = require('fs');
  if (!fs.existsSync(configPath)) {
    const resourceConfigPath = app.isPackaged
      ? join(process.resourcesPath, 'pipelock.yaml')
      : join(__dirname, '..', '..', 'resources', 'pipelock.yaml');
    fs.copyFileSync(resourceConfigPath, configPath);
    console.log(`Created pipelock config at ${configPath}`);
  }

  // Initialize managers
  pipelockManager = new PipelockManager(userData, configPath);
  fileWatcher = new FileWatcher();
  processMonitor = new ProcessMonitor();
  webhookServer = new WebhookServer(7890);
  alertEngine = new AlertEngine();

  // Setup tray
  trayManager = new TrayManager(
    (active) => handleKillSwitch(active),
    () => showEventWindow(),
    () => shutdown()
  );
  trayManager.create();

  try {
    // Start services
    await pipelockManager.start();
    await webhookServer.start();
    fileWatcher.start();
    processMonitor.start();

    console.log('✅ All services started');

    // Wire up events
    fileWatcher.on('file-change', (event) => {
      const hasRunningTool = alertEngine.hasRunningAiTools();
      alertEngine.handleFileWatcherEvent(event, hasRunningTool);
    });

    processMonitor.on('process-change', (event) => {
      alertEngine.handleProcessEvent(event);
      console.log(`Process event: ${event.type} (${event.processName})`);
    });

    webhookServer.on('pipelock-event', (event) => {
      alertEngine.handlePipelockEvent(event);
    });

    alertEngine.on('alert', (alert) => {
      console.log(`🚨 Alert: ${alert.type} - ${alert.message}`);
      trayManager.updateAlert(alert);
      showAlertNotification(alert);

      // Notify renderer if window is open
      if (eventWindow && !eventWindow.isDestroyed()) {
        eventWindow.webContents.send('new-alert', alert);
      }

      // Auto-open popup for critical alerts
      if (alert.severity === 'critical' || alert.severity === 'high') {
        showEventWindow();
      }
    });

    // Setup shell proxy on first launch
    await setupShellProxy();

  } catch (err) {
    console.error('Failed to initialize services:', err);
    await shutdown();
  }
}

function showEventWindow() {
  if (eventWindow) {
    eventWindow.show();
    eventWindow.focus();
    return;
  }

  eventWindow = new BrowserWindow({
    width: 400,
    height: 600,
    webPreferences: {
      preload: join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    },
    show: false
  });

  const isDev = !app.isPackaged;
  const url = isDev
    ? 'http://localhost:3000'
    : `file://${join(__dirname, '..', 'renderer', 'index.html')}`;

  eventWindow.loadURL(url).catch(err => console.error('Failed to load event window:', err));
  eventWindow.show();

  eventWindow.on('closed', () => {
    eventWindow = null;
  });

  // Reset unread count when window is shown
  alertEngine.getAlerts().forEach(a => alertEngine.markAlertAsRead(a.id));
  trayManager.resetUnreadCount();
}

async function handleKillSwitch(active: boolean) {
  try {
    await pipelockManager.toggleKillSwitch(active);
    trayManager.toggleKillSwitch(active);
  } catch (err) {
    console.error('Failed to toggle kill switch:', err);
  }
}

async function shutdown() {
  console.log('🛑 Shutting down SentinelTray...');

  fileWatcher.stop();
  processMonitor.stop();
  await webhookServer.stop();
  await pipelockManager.stop();

  trayManager.destroy();

  if (eventWindow) {
    eventWindow.destroy();
  }

  app.quit();
}

// Setup IPC handlers
ipcMain.handle('get-alerts', () => {
  return alertEngine.getAlerts();
});

ipcMain.handle('toggle-kill-switch', async () => {
  isKillSwitchActive = !isKillSwitchActive;
  await handleKillSwitch(isKillSwitchActive);
});

ipcMain.on('clear-alerts', () => {
  // TODO: Implement alert clearing
});

app.on('ready', initialize);
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    shutdown();
  }
});
app.on('before-quit', async () => {
  await shutdown();
});
