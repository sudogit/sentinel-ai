import { app, ipcMain } from 'electron';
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

  // Setup tray FIRST so user sees something immediately
  trayManager = new TrayManager(
    (active) => handleKillSwitch(active),
    () => {}, // No longer needed
    () => shutdown()
  );
  trayManager.create();
  console.log('✅ Tray icon created');
  console.log('💡 Click the 🛡️ shield in menu bar to view alerts in dropdown');

  // Start services in background (don't block on initialization)
  try {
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
    });

    // Setup shell proxy on first launch
    await setupShellProxy();

  } catch (err) {
    console.error('Failed to initialize services:', err);
    console.error('Tray will continue running for manual control');
    // Don't shutdown - let tray stay visible for user control
  }
}

function updateTrayAlerts() {
  // Update tray with latest alerts
  const alerts = alertEngine.getAlerts();
  trayManager.setAlerts(alerts);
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
