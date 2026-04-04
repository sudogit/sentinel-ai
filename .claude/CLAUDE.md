# Claude Code Session Guide

## Project: SentinelTray — macOS AI Firewall

This project builds a system-tray security monitoring app that watches for AI tools (Claude Code, Cursor, Copilot, etc.) exfiltrating secrets or deleting files.

## Quick Navigation

- **Getting Started** → `QUICKSTART.md` (5-minute setup)
- **System Design** → `ARCHITECTURE.md` (data flows, component design)
- **What's Built** → `IMPLEMENTATION_CHECKLIST.md` (status of all components)
- **Testing Guide** → `TESTING.md` (test scenarios & debugging)
- **Delivery Details** → `DELIVERY_SUMMARY.md` (what you got)
- **Development** → This file

## Tech Stack

- Electron 28 (desktop app)
- TypeScript 5.3 (type-safe)
- pipelock (agent firewall, bundled Go binary)
- chokidar (file watcher)
- express (webhook server)
- electron-store (alert persistence)

## Key Files to Know

### Core Application
```
src/main/index.ts              # App entry point, orchestration
src/main/alert-engine.ts       # Event correlation & deduplication
src/main/pipelock-manager.ts   # Spawns pipelock binary
src/main/file-watcher.ts       # Monitors sensitive paths
src/main/process-monitor.ts    # Detects AI tool processes
```

### Configuration
```
resources/pipelock.yaml        # DLP patterns, proxy config
package.json                   # Dependencies & scripts
```

### Tests & Docs
```
TESTING.md                     # How to test the app
ARCHITECTURE.md                # System design
```

## Common Commands

```bash
npm install                     # Install dependencies
npm run download-pipelock       # Fetch pipelock binary
npm run dev                     # Start in dev mode
npm run build                   # Build for macOS
npm run tsc-watch               # Watch TypeScript compilation
./verify-setup.sh               # Check installation
```

## Development Workflow

1. **Start dev server:** `npm run dev`
2. **Edit TypeScript:** Changes auto-compile via `tsc --watch`
3. **Restart app:** Ctrl+C and `npm run dev` again (Electron doesn't hot-reload)
4. **Check logs:** Output goes to console (dev mode)
5. **Test scenarios:** See TESTING.md

## Important Notes

- **pipelock binary** — Downloaded automatically; required for app to start
- **Shell proxy** — Set up via `~/.sentinel-tray-proxy.sh` (auto-created on first launch)
- **Alert storage** — Persisted via electron-store in `~/.config/SentinelTray/`
- **Configuration** — Edit `~/.config/SentinelTray/pipelock.yaml` to customize

## Debugging Tips

```bash
# See pipelock health
curl http://localhost:8888/health

# Check webhook server
curl http://localhost:7890/health

# Monitor tray icon events
tail -f /tmp/sentinel.log    # (if you redirect npm run dev output)

# Check running processes
ps aux | grep -E "pipelock|node|electron"
```

## Architecture Summary

```
AI Tools (claude, cursor, etc.)
         ↓ (HTTPS_PROXY=:8888)
    pipelock proxy
         ↓
    DLP scanning
         ↓
    ┌────┴────┬────────┬─────────┐
    ↓         ↓        ↓         ↓
 Webhook  File        Process   (blocked
 Server   Watcher     Monitor    requests)
    ↓         ↓        ↓
    └────┬────┴────┬───┘
         ↓         ↓
    Alert Engine (dedupe, correlate)
         ↓
    Tray Icon + Notifications
```

## Next Steps

1. Run `npm install && npm run download-pipelock && npm run dev`
2. Source `~/.sentinel-tray-proxy.sh` in your shell
3. Try the test scenarios in TESTING.md
4. Customize `resources/pipelock.yaml` as needed
5. For production: `npm run build`

## Where to Get Help

- **Architecture questions** → `ARCHITECTURE.md`
- **Testing help** → `TESTING.md`
- **Setup issues** → `QUICKSTART.md`
- **Component status** → `IMPLEMENTATION_CHECKLIST.md`
- **Build info** → `DELIVERY_SUMMARY.md`

## Project Structure

```
.
├── src/
│   ├── main/          # Electron main process (11 files)
│   ├── renderer/      # UI popup window
│   └── shared/        # TypeScript types
├── resources/         # Icons, config, pipelock binaries
├── scripts/           # Build scripts
├── package.json       # Dependencies & npm scripts
├── tsconfig.json      # TypeScript configuration
├── ARCHITECTURE.md    # System design
├── TESTING.md         # Test scenarios
├── QUICKSTART.md      # 5-minute setup
└── README.md          # Overview
```

Good luck! 🛡️
