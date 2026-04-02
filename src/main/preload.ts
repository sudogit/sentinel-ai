import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('electronAPI', {
  getAlerts: () => ipcRenderer.invoke('get-alerts'),
  toggleKillSwitch: () => ipcRenderer.invoke('toggle-kill-switch'),
  clearAlerts: () => ipcRenderer.send('clear-alerts'),
  onNewAlert: (callback: (alert: any) => void) => {
    ipcRenderer.on('new-alert', (event, alert) => callback(alert));
  }
});
