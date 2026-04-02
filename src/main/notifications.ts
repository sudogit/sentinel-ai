import { Notification } from 'electron';
import { Alert } from '../shared/types';

export function showAlertNotification(alert: Alert): void {
  const notification = new Notification({
    title: `SentinelTray - ${alert.type}`,
    body: alert.message,
    icon: getIconForSeverity(alert.severity),
    timeoutType: 'default',
    urgency: getSoundLevel(alert.severity)
  });

  notification.show();
}

function getIconForSeverity(severity: string): string | undefined {
  // Icons would be loaded from resources
  return undefined;
}

function getSoundLevel(severity: string): 'critical' | 'normal' | 'low' {
  switch (severity) {
    case 'critical':
      return 'critical';
    case 'high':
      return 'normal';
    default:
      return 'low';
  }
}
