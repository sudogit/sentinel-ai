import { EventEmitter } from 'events';
import { execSync } from 'child_process';
import { ProcessEvent } from '../shared/types';

export class ProcessMonitor extends EventEmitter {
  private running = false;
  private interval: ReturnType<typeof setInterval> | null = null;
  private currentProcesses = new Set<number>();
  private aiToolNames = ['claude', 'cursor', 'copilot', 'windsurf', 'codeium', 'continue'];

  start(): void {
    if (this.running) return;
    this.running = true;

    this.interval = setInterval(() => this.checkProcesses(), 5000);
    this.checkProcesses(); // Run immediately
    console.log('ProcessMonitor: started');
  }

  stop(): void {
    if (this.interval) {
      clearInterval(this.interval);
      this.interval = null;
    }
    this.running = false;
    console.log('ProcessMonitor: stopped');
  }

  private checkProcesses(): void {
    try {
      const output = execSync('ps aux', { encoding: 'utf8' });
      const lines = output.split('\n').slice(1);
      const foundPids = new Set<number>();

      lines.forEach(line => {
        const parts = line.split(/\s+/);
        if (parts.length < 2) return;

        const pid = parseInt(parts[1]);
        const cmdline = parts.slice(10).join(' ');

        for (const toolName of this.aiToolNames) {
          if (cmdline.includes(toolName)) {
            foundPids.add(pid);
            if (!this.currentProcesses.has(pid)) {
              this.currentProcesses.add(pid);
              this.emit('process-change', {
                type: 'ai_tool_started',
                processName: toolName,
                pid,
                timestamp: Date.now()
              } as ProcessEvent);
            }
            break;
          }
        }
      });

      // Check for stopped processes
      this.currentProcesses.forEach(pid => {
        if (!foundPids.has(pid)) {
          this.currentProcesses.delete(pid);
          // Try to extract tool name from previously seen process
          this.emit('process-change', {
            type: 'ai_tool_stopped',
            processName: 'unknown',
            pid,
            timestamp: Date.now()
          } as ProcessEvent);
        }
      });
    } catch (err) {
      console.error('ProcessMonitor: error checking processes', err);
    }
  }

  getRunningTools(): number[] {
    return Array.from(this.currentProcesses);
  }
}
