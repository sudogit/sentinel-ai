import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('electronAPI', {
  // Settings
  getSettings: () => ipcRenderer.invoke('get-settings'),
  saveSetting: (key: string, value: any) => ipcRenderer.invoke('save-setting', key, value),
  setDlpMode: (mode: string) => ipcRenderer.invoke('set-dlp-mode', mode),
  addAllowedDomain: (domain: string) => ipcRenderer.invoke('add-allowed-domain', domain),
  removeAllowedDomain: (domain: string) => ipcRenderer.invoke('remove-allowed-domain', domain),
  clearAlerts: () => ipcRenderer.send('clear-alerts'),
  clearAllAlerts: () => ipcRenderer.send('clear-all-alerts'),
  resetSettings: () => ipcRenderer.invoke('reset-settings'),
  exportSettings: (json: string) => ipcRenderer.invoke('export-settings', json),
  openUrl: (url: string) => ipcRenderer.invoke('open-url', url)
});
