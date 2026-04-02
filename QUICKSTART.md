# ⚡ SentinelTray Quick Start

## 5-minute setup

### Step 1: Install dependencies
```bash
npm install
```

### Step 2: Download pipelock binary
```bash
npm run download-pipelock
```

### Step 3: Run in development mode
```bash
npm run dev
```

You should see:
- ✅ pipelock starting
- ✅ Webhook server on :7890
- ✅ File watchers starting
- ✅ Tray icon appearing in menu bar

### Step 4: Set up shell proxy (one-time)
When the app starts, it automatically prompts you to add this to your `~/.zshrc`:

```bash
source ~/.sentinel-tray-proxy.sh
```

Restart your terminal:
```bash
exec zsh
```

## Test it

### Test 1: Verify pipelock is running
```bash
curl http://localhost:8888/health
# Should return: {"version":"...","uptime":"..."}
```

### Test 2: Trigger an LLM_CALL alert
```bash
claude --version
```
Should create an info-level alert in the tray.

### Test 3: Trigger a FILE_DELETED alert
```bash
touch ~/test-delete-me.txt && rm ~/test-delete-me.txt
```
Should create a high-severity alert.

### Test 4: Test DLP blocking (fake secret)
```bash
curl --proxy http://127.0.0.1:8888 \
  "http://example.com?q=sk-ant-abc123xyz"
```
Should be blocked with a DLP alert.

### Test 5: Enable kill switch
Click tray menu → "Enable Kill Switch" → tray turns red → all traffic blocked

## Project layout

```
.
├── package.json           # Dependencies & scripts
├── tsconfig.json          # TypeScript config
├── electron-builder.config.js
├── src/
│   ├── main/             # Electron main process
│   ├── renderer/         # UI (popup window)
│   └── shared/           # Types shared between processes
├── resources/            # Icons, configs, binaries
├── scripts/              # Build scripts
└── dist/                 # Compiled JavaScript (generated)
```

## What happens on startup

1. **Electron app launches** → `src/main/index.ts`
2. **pipelock binary spawns** → listens on :8888 (proxy) & :9090 (kill switch)
3. **File watcher starts** → monitors ~/.ssh/, ~/.env, ~/Documents, AddressBook
4. **Process monitor starts** → polls ps for claude, cursor, copilot, etc.
5. **Webhook server starts** → listens on :7890 for pipelock events
6. **Alert engine initializes** → correlates all events into unified alerts
7. **Tray icon appears** → green (safe) initially
8. **Shell proxy setup** → creates ~/.sentinel-tray-proxy.sh if it doesn't exist

## Key files to understand

| File | Purpose |
|------|---------|
| `src/main/index.ts` | Orchestrates all services, sets up IPC |
| `src/main/pipelock-manager.ts` | Spawns/kills pipelock binary |
| `src/main/alert-engine.ts` | Correlates file, process, and network events into alerts |
| `src/main/file-watcher.ts` | Monitors sensitive paths |
| `src/main/process-monitor.ts` | Polls for AI tool processes |
| `src/main/webhook-server.ts` | Receives events from pipelock |
| `src/main/tray.ts` | System tray UI |
| `src/renderer/index.html` | Event log popup window |
| `resources/pipelock.yaml` | pipelock configuration |

## Next steps

1. **Customize DLP patterns** — Edit `~/.config/SentinelTray/pipelock.yaml`
2. **Add more AI tools** — Edit `processMonitor.aiToolNames` in `process-monitor.ts`
3. **Build for release** — `npm run build` creates a signed .dmg
4. **Monitor in production** — Configure pipelock webhook to send to your SIEM

## Debugging

### See all logs
```bash
# Electron main process logs (in dev mode)
npm run dev 2>&1 | tee /tmp/sentinel.log

# pipelock logs
tail -f ~/.config/SentinelTray/pipelock.log
```

### Check services
```bash
# pipelock health
curl http://localhost:8888/health

# Webhook server
curl http://localhost:7890/health

# Kill switch status
curl http://localhost:9090/api/v1/killswitch
```

### Rebuild TypeScript
```bash
npm run tsc-watch
```

## Stopping the app
- Click tray menu → Quit
- Or press Ctrl+C in terminal

That's it! You're now monitoring your AI tools for suspicious activity. 🛡️
