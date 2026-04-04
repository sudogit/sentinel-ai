import { spawn, ChildProcess } from 'child_process';
import { existsSync } from 'fs';
import { join } from 'path';
import { app } from 'electron';
import axios from 'axios';

export class PipelockManager {
  private process: ChildProcess | null = null;
  private isRunning = false;
  private port = 8888;
  private killSwitchPort = 9090;
  private configPath: string;
  private dataDir: string;

  constructor(dataDir: string, configPath: string) {
    this.dataDir = dataDir;
    this.configPath = configPath;
  }

  async start(): Promise<void> {
    if (this.isRunning) {
      console.log('PipelockManager: already running');
      return;
    }

    const binaryPath = this.getBinaryPath();
    if (!existsSync(binaryPath)) {
      throw new Error(`Pipelock binary not found at ${binaryPath}`);
    }

    console.log(`Starting pipelock from ${binaryPath}`);
    this.process = spawn(binaryPath, ['run', '--config', this.configPath], {
      stdio: ['ignore', 'pipe', 'pipe'],
      env: { ...process.env }
    });

    this.process.stdout?.on('data', (data) => {
      console.log(`[pipelock] ${data.toString().trim()}`);
    });

    this.process.stderr?.on('data', (data) => {
      console.error(`[pipelock] ${data.toString().trim()}`);
    });

    this.process.on('exit', (code) => {
      console.log(`Pipelock exited with code ${code}`);
      this.isRunning = false;
      // Auto-restart after delay
      setTimeout(() => {
        if (!this.isRunning) {
          this.start().catch(err => console.error('Failed to restart pipelock:', err));
        }
      }, 3000);
    });

    // Wait for health check (60 second timeout)
    await this.waitForReady(60000);
    this.isRunning = true;
  }

  private getBinaryPath(): string {
    const arch = process.arch === 'arm64' ? 'arm64' : 'amd64';
    const binaryName = `pipelock-darwin-${arch}`;

    if (app.isPackaged) {
      return join(process.resourcesPath, binaryName);
    } else {
      return join(__dirname, '..', '..', 'resources', binaryName);
    }
  }

  private async waitForReady(timeoutMs: number): Promise<void> {
    const startTime = Date.now();
    while (Date.now() - startTime < timeoutMs) {
      try {
        const response = await axios.get(`http://localhost:${this.port}/health`, { timeout: 1000 });
        if (response.status === 200) {
          console.log('Pipelock is ready');
          return;
        }
      } catch (err) {
        // Still starting up
      }
      await new Promise(r => setTimeout(r, 500));
    }
    throw new Error('Pipelock failed to become ready within timeout');
  }

  async stop(): Promise<void> {
    if (this.process) {
      this.process.kill();
      this.process = null;
      this.isRunning = false;
    }
  }

  async toggleKillSwitch(active: boolean): Promise<void> {
    try {
      await axios.post(`http://localhost:${this.killSwitchPort}/api/v1/killswitch`, {
        active
      }, { timeout: 5000 });
      console.log(`Kill switch ${active ? 'activated' : 'deactivated'}`);
    } catch (err) {
      console.error('Failed to toggle kill switch:', err);
      throw err;
    }
  }

  getStatus(): { isRunning: boolean; port: number } {
    return { isRunning: this.isRunning, port: this.port };
  }
}
