import { EventEmitter } from 'events';
import { Alert, AlertType, AlertSeverity, FileWatcherEvent, ProcessEvent, PipelockEvent } from '../shared/types';
import { v4 as uuidv4 } from 'uuid';
import Store from 'electron-store';

const alertSeverityMap: Record<AlertType, AlertSeverity> = {
  [AlertType.DLP_BLOCKED]: AlertSeverity.CRITICAL,
  [AlertType.SSH_KEY_ACCESS]: AlertSeverity.HIGH,
  [AlertType.CONTACTS_ACCESS]: AlertSeverity.HIGH,
  [AlertType.FILE_DELETED]: AlertSeverity.HIGH,
  [AlertType.API_TOKEN_ACCESS]: AlertSeverity.HIGH,
  [AlertType.LLM_CALL]: AlertSeverity.INFO,
  [AlertType.DOCUMENT_ACCESS]: AlertSeverity.MEDIUM,
  [AlertType.URL_BLOCKED]: AlertSeverity.HIGH,
  [AlertType.PROMPT_INJECTION]: AlertSeverity.HIGH,
  [AlertType.TOOL_POISONING]: AlertSeverity.HIGH
};

export class AlertEngine extends EventEmitter {
  private alerts: Alert[] = [];
  private lastAlerts = new Map<string, number>();
  private dedupWindowMs = 30000; // 30 seconds
  private runningAiTools = new Set<number>();
  private maxStoredAlerts = 500;
  private store: Store;

  constructor() {
    super();
    this.store = new Store();
    this.loadAlerts();
  }

  handlePipelockEvent(event: PipelockEvent): void {
    let type: AlertType;
    let message: string;

    switch (event.type) {
      case 'dlp_match':
        type = AlertType.DLP_BLOCKED;
        message = `DLP pattern detected: ${event.pattern}`;
        break;
      case 'url_blocked':
        type = AlertType.URL_BLOCKED;
        message = `URL blocked: ${event.url}`;
        break;
      case 'prompt_injection':
        type = AlertType.PROMPT_INJECTION;
        message = 'Prompt injection attempt detected';
        break;
      case 'tool_poisoning':
        type = AlertType.TOOL_POISONING;
        message = 'Tool poisoning attempt detected';
        break;
      default:
        return;
    }

    this.createAlert(type, message, {
      url: event.url,
      domain: event.domain,
      pattern: event.pattern
    });
  }

  handleFileWatcherEvent(event: FileWatcherEvent, hasRunningAiTool: boolean): void {
    // Only alert if an AI tool is running
    if (!hasRunningAiTool && event.type !== 'file_deleted') {
      return;
    }

    const typeMap: Record<string, AlertType> = {
      ssh_key_access: AlertType.SSH_KEY_ACCESS,
      api_token_access: AlertType.API_TOKEN_ACCESS,
      contacts_access: AlertType.CONTACTS_ACCESS,
      document_access: AlertType.DOCUMENT_ACCESS,
      file_deleted: AlertType.FILE_DELETED
    };

    const type = typeMap[event.type as any];
    if (!type) return;

    const message = `${type.replace(/_/g, ' ')}: ${event.path}`;
    this.createAlert(type, message, {
      path: event.path,
      processName: event.processName
    });
  }

  handleProcessEvent(event: ProcessEvent): void {
    if (event.type === 'ai_tool_started') {
      this.runningAiTools.add(event.pid);
    } else {
      this.runningAiTools.delete(event.pid);
    }
  }

  private createAlert(type: AlertType, message: string, details: any = {}): void {
    const dedupKey = `${type}:${details.path || details.url || details.domain}`;
    const now = Date.now();

    // Check dedup window
    const lastAlert = this.lastAlerts.get(dedupKey);
    if (lastAlert && now - lastAlert < this.dedupWindowMs) {
      return;
    }

    this.lastAlerts.set(dedupKey, now);

    const alert: Alert = {
      id: uuidv4(),
      type,
      severity: alertSeverityMap[type],
      timestamp: now,
      message,
      details,
      read: false
    };

    this.alerts.unshift(alert);
    if (this.alerts.length > this.maxStoredAlerts) {
      this.alerts = this.alerts.slice(0, this.maxStoredAlerts);
    }

    this.saveAlerts();
    this.emit('alert', alert);
  }

  getAlerts(): Alert[] {
    return this.alerts;
  }

  markAlertAsRead(id: string): void {
    const alert = this.alerts.find(a => a.id === id);
    if (alert) {
      alert.read = true;
      this.saveAlerts();
    }
  }

  hasRunningAiTools(): boolean {
    return this.runningAiTools.size > 0;
  }

  private saveAlerts(): void {
    this.store.set('alerts', this.alerts);
  }

  private loadAlerts(): void {
    const stored = this.store.get('alerts') as Alert[] | undefined;
    if (stored) {
      this.alerts = stored;
    }
  }
}
