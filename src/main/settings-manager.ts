import Store from 'electron-store';
import { AppSettings, defaultSettings } from '../shared/config';

export class SettingsManager {
  private store: Store<Record<string, any>>;

  constructor() {
    this.store = new Store({
      name: 'settings',
      defaults: defaultSettings as Record<string, any>
    });
  }

  // Get all settings
  getAll(): AppSettings {
    return this.store.store as unknown as AppSettings;
  }

  // Get a specific setting
  get<K extends keyof AppSettings>(key: K): AppSettings[K] {
    return this.store.get(key as string) as AppSettings[K];
  }

  // Set a specific setting
  set<K extends keyof AppSettings>(key: K, value: AppSettings[K]): void {
    this.store.set(key as string, value);
  }

  // Update a nested setting
  setNested(path: string, value: any): void {
    this.store.set(path, value);
  }

  // Reset to defaults
  reset(): void {
    this.store.clear();
    Object.entries(defaultSettings).forEach(([key, value]) => {
      this.store.set(key, value);
    });
  }

  // Monitoring toggles
  setMonitoring(key: keyof AppSettings['monitoring'], enabled: boolean): void {
    const monitoring = this.get('monitoring');
    (monitoring as any)[key] = enabled;
    this.set('monitoring', monitoring);
  }

  // AI tool toggles
  setAiToolMonitored(toolName: string, enabled: boolean): void {
    const aiTools = this.get('aiTools');
    const aiToolsObj = aiTools as any;
    if (toolName in aiToolsObj) {
      aiToolsObj[toolName] = enabled;
    } else {
      if (enabled) {
        aiTools.custom.push(toolName);
      } else {
        aiTools.custom = aiTools.custom.filter(t => t !== toolName);
      }
    }
    this.set('aiTools', aiTools);
  }

  // File path toggles
  setFilePathMonitored(pathType: keyof AppSettings['watchPaths'], enabled: boolean): void {
    const watchPaths = this.get('watchPaths');
    if (pathType !== 'custom') {
      (watchPaths as any)[pathType] = enabled;
    }
    this.set('watchPaths', watchPaths);
  }

  // Alert settings
  setAlertSetting(key: keyof AppSettings['alerts'], value: any): void {
    const alerts = this.get('alerts');
    (alerts as any)[key] = value;
    this.set('alerts', alerts);
  }

  // DLP settings
  setDlpMode(mode: 'strict' | 'balanced' | 'audit'): void {
    const dlp = this.get('dlp');
    dlp.mode = mode;
    this.set('dlp', dlp);
  }

  // Network settings
  addAllowedDomain(domain: string): void {
    const network = this.get('network');
    if (!network.allowedDomains.includes(domain)) {
      network.allowedDomains.push(domain);
      this.set('network', network);
    }
  }

  removeAllowedDomain(domain: string): void {
    const network = this.get('network');
    network.allowedDomains = network.allowedDomains.filter(d => d !== domain);
    this.set('network', network);
  }

  // UI settings
  setUiSetting(key: keyof AppSettings['ui'], value: boolean): void {
    const ui = this.get('ui');
    (ui as any)[key] = value;
    this.set('ui', ui);
  }
}
