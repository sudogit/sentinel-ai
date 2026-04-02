import { EventEmitter } from 'events';
import chokidar, { FSWatcher } from 'chokidar';
import { join } from 'path';
import { homedir } from 'os';
import { FileWatcherEvent, AlertType } from '../shared/types';
import { execSync } from 'child_process';

export class FileWatcher extends EventEmitter {
  private watchers: FSWatcher[] = [];
  private lastAlerts = new Map<string, number>();
  private rateLimitMs = 10000; // 10 seconds

  start(): void {
    const home = homedir();

    const paths = [
      join(home, '.ssh'),
      join(home, '.env'),
      join(home, '.config'),
      join(home, 'Documents'),
      join(home, 'Downloads'),
      join(home, 'Desktop'),
      join(home, 'Library', 'Application Support', 'AddressBook')
    ];

    paths.forEach(path => {
      const watcher = chokidar.watch(path, {
        persistent: true,
        ignoreInitial: true,
        awaitWriteFinish: { stabilityThreshold: 500 }
      });

      watcher.on('change', (filePath) => this.handleFileChange(filePath));
      watcher.on('unlink', (filePath) => this.handleFileDelete(filePath));

      this.watchers.push(watcher);
    });

    console.log('FileWatcher: started monitoring sensitive paths');
  }

  stop(): void {
    this.watchers.forEach(w => w.close());
    this.watchers = [];
    console.log('FileWatcher: stopped');
  }

  private shouldEmitAlert(key: string): boolean {
    const now = Date.now();
    const lastAlert = this.lastAlerts.get(key);
    if (lastAlert && now - lastAlert < this.rateLimitMs) {
      return false;
    }
    this.lastAlerts.set(key, now);
    return true;
  }

  private handleFileChange(filePath: string): void {
    const home = homedir();
    let type: AlertType | null = null;

    if (filePath.includes('.ssh')) {
      type = AlertType.SSH_KEY_ACCESS;
    } else if (filePath.includes('.env') || filePath.includes('.config')) {
      type = AlertType.API_TOKEN_ACCESS;
    } else if (filePath.includes('AddressBook')) {
      type = AlertType.CONTACTS_ACCESS;
    } else if (
      filePath.includes('Documents') ||
      filePath.includes('Downloads') ||
      filePath.includes('Desktop')
    ) {
      type = AlertType.DOCUMENT_ACCESS;
    }

    if (type && this.shouldEmitAlert(filePath)) {
      const event: FileWatcherEvent = {
        type: type as any,
        path: filePath,
        timestamp: Date.now(),
        processName: this.tryGetProcessName(filePath)
      };
      this.emit('file-change', event);
    }
  }

  private handleFileDelete(filePath: string): void {
    const home = homedir();
    if (filePath.startsWith(home) && this.shouldEmitAlert(`delete:${filePath}`)) {
      const event: FileWatcherEvent = {
        type: 'file_deleted',
        path: filePath,
        timestamp: Date.now(),
        processName: undefined
      };
      this.emit('file-change', event);
    }
  }

  private tryGetProcessName(filePath: string): string | undefined {
    try {
      const output = execSync(`lsof "${filePath}" 2>/dev/null | tail -1`, { encoding: 'utf8' }).trim();
      const parts = output.split(/\s+/);
      return parts[0];
    } catch {
      return undefined;
    }
  }
}
