import { writeFileSync, existsSync } from 'fs';
import { join } from 'path';
import { homedir } from 'os';
import { dialog } from 'electron';

const PROXY_SHELL_FILE = join(homedir(), '.sentinel-tray-proxy.sh');

export async function setupShellProxy(): Promise<void> {
  if (existsSync(PROXY_SHELL_FILE)) {
    console.log('Shell proxy already set up');
    return;
  }

  const shellScript = `#!/bin/bash
# SentinelTray proxy wrapper
# Routes AI tool traffic through pipelock firewall

function claude() { HTTPS_PROXY=http://127.0.0.1:8888 command claude "$@"; }
function cursor() { HTTPS_PROXY=http://127.0.0.1:8888 command cursor "$@"; }
function copilot() { HTTPS_PROXY=http://127.0.0.1:8888 command copilot "$@"; }
function windsurf() { HTTPS_PROXY=http://127.0.0.1:8888 command windsurf "$@"; }
function codeium() { HTTPS_PROXY=http://127.0.0.1:8888 command codeium "$@"; }
`;

  writeFileSync(PROXY_SHELL_FILE, shellScript);

  const result = await dialog.showMessageBox({
    type: 'info',
    title: 'SentinelTray Setup',
    message: 'Shell proxy configured',
    detail: `To enable AI tool monitoring, add this line to your ~/.zshrc or ~/.bashrc:\n\nsource ~/.sentinel-tray-proxy.sh\n\nThen restart your terminal.`,
    buttons: ['OK', 'Open Shell Config']
  });

  if (result.response === 1) {
    // User clicked "Open Shell Config"
    const { shell } = require('electron');
    shell.openPath(join(homedir(), '.zshrc'));
  }
}

export function isShellProxySetup(): boolean {
  return existsSync(PROXY_SHELL_FILE);
}
