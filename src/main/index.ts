import { app, ipcMain } from 'electron';
import { join } from 'path';
import { PipelockManager } from './pipelock-manager';
import { FileWatcher } from './file-watcher';
import { ProcessMonitor } from './process-monitor';
import { WebhookServer } from './webhook-server';
import { AlertEngine } from './alert-engine';
import { TrayManager } from './tray';
import { PatternManager } from './pattern-manager';
import { setupShellProxy } from './shell-setup';
import { showAlertNotification } from './notifications';
import Store from 'electron-store';

let pipelockManager: PipelockManager;
let fileWatcher: FileWatcher;
let processMonitor: ProcessMonitor;
let webhookServer: WebhookServer;
let alertEngine: AlertEngine;
let trayManager: TrayManager;
let patternManager: PatternManager;
let isKillSwitchActive = false;

const store = new Store();
const userData = app.getPath('userData');
const configPath = join(userData, 'pipelock.yaml');

async function initialize() {
  console.log('🚀 Starting SentinelTray...');

  // Hide from dock on macOS - tray-only app
  if (process.platform === 'darwin') {
    app.dock.hide();
  }

  // Initialize pattern manager (loads DLP configuration)
  PatternManager.initializeDefaults();
  patternManager = new PatternManager();
  const dlpSummary = patternManager.getSummary();
  console.log(`📋 DLP Engine: ${dlpSummary.enabledCount} patterns enabled (mode: ${dlpSummary.mode})`);
  if (dlpSummary.customCount > 0) {
    console.log(`🔧 Custom patterns: ${dlpSummary.customCount}`);
  }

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

  // Start webhook server FIRST (no deps)
  try {
    await webhookServer.start();
    console.log('✅ Webhook server started on :7890');
  } catch (err) {
    console.error('Failed to start webhook server:', err);
  }

  // Wire up events immediately
  fileWatcher.on('file-change', (event) => {
    const hasRunningTool = alertEngine.hasRunningAiTools();
    alertEngine.handleFileWatcherEvent(event, hasRunningTool);
  });

  processMonitor.on('process-change', (event) => {
    alertEngine.handleProcessEvent(event);
    console.log(`Process event: ${event.type} (${event.processName})`);
  });

  webhookServer.on('pipelock-event', (event) => {
    console.log(`📨 Webhook event received: ${event.type}`);
    alertEngine.handlePipelockEvent(event);
  });

  alertEngine.on('alert', (alert) => {
    console.log(`🚨 Alert: ${alert.type} - ${alert.message}`);
    trayManager.updateAlert(alert);
    showAlertNotification(alert);
  });

  // Start other services in background (don't block)
  fileWatcher.start();
  processMonitor.start();
  console.log('✅ File watcher and process monitor started');

  // Start pipelock in background
  pipelockManager.start().catch(err => {
    console.error('Failed to start pipelock:', err);
  });

  // Setup shell proxy
  setupShellProxy().catch(err => {
    console.error('Failed to setup shell proxy:', err);
  });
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
