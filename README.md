# 🛡️ SentinelTray — macOS AI Firewall

> **Real-time security monitoring for AI tools. Detects and blocks secret exfiltration, file access, and suspicious behavior.**

A production-ready Electron app that monitors Claude Code, Cursor, Copilot, and other AI tools for attempts to access sensitive data or exfiltrate secrets. Built on [pipelock](https://github.com/luckyPipewrench/pipelock), a battle-tested agent firewall with 47 DLP patterns.

## 🚨 What It Catches

```
Request: curl --proxy http://127.0.0.1:8888 "httpbin.org/get?secret=sk-ant-abc123"
Result:  🚫 BLOCKED — "DLP match: Credential in URL (high)"
```

| Threat | Detection | Action |
|--------|-----------|--------|
| SSH key exfiltration | File access monitor + DLP scan | Alert + optional block |
| API token theft | .env/config file monitor | Alert immediately |
| Contact data access | AddressBook DB monitor | Alert + correlate with AI tool |
| File deletion | Filesystem watcher | Alert with timestamp |
| Prompt injection | pipelock response scanner | Block/log attempt |

---

## 📐 Architecture

```mermaid
graph TB
    subgraph User["👤 User Machine"]
        Claude["Claude Code<br/>curl --proxy=:8888"]
        Cursor["Cursor<br/>HTTPS_PROXY=:8888"]
        Copilot["GitHub Copilot<br/>shell wrapper"]
    end
    
    subgraph Monitor["🛡️ SentinelTray Electron"]
        Tray["📍 System Tray<br/>Green/Yellow/Red"]
        Settings["⚙️ Settings UI<br/>7 tabs, 47+ options"]
        EventLog["📊 Event Window<br/>Alert history"]
    end
    
    subgraph Core["Core Services"]
        AlertEngine["🧠 Alert Engine<br/>• Correlate events<br/>• Deduplicate 30s<br/>• Severity assign"]
        WebhookServer["🔗 Webhook Server<br/>:7890 receive events"]
        PipelockMgr["⚙️ Pipelock Manager<br/>Spawn/monitor"]
    end
    
    subgraph Monitoring["📡 Monitoring Layer"]
        FileWatcher["📁 File Watcher<br/>~/.ssh/, .env<br/>~/Documents"]
        ProcessMon["🤖 Process Monitor<br/>Poll ps aux<br/>Detect AI tools"]
        Pipelock["🔐 pipelock Proxy<br/>:8888 HTTPS<br/>47 DLP patterns"]
    end
    
    subgraph Storage["💾 Storage"]
        Config["pipelock.yaml"]
        Settings_File["settings.json"]
        Alerts["alerts.json"]
    end
    
    Claude -->|HTTPS_PROXY=:8888| Pipelock
    Cursor -->|shell wrapper| Pipelock
    Copilot -->|forward proxy| Pipelock
    
    Pipelock -->|webhook| WebhookServer
    Pipelock -->|scan| AlertEngine
    
    FileWatcher -->|file events| AlertEngine
    ProcessMon -->|process state| AlertEngine
    
    AlertEngine -->|notify| Tray
    AlertEngine -->|notify| EventLog
    AlertEngine -->|save| Alerts
    
    AlertEngine -->|listen| EventLog
    Settings -->|configure| Core
    
    PipelockMgr -->|manages| Pipelock
    WebhookServer -->|receives| Core
    
    Config -->|config| Pipelock
    Settings_File -->|prefs| Monitor
    
    style User fill:#f9f9f9,stroke:#999
    style Monitor fill:#e8f4f8,stroke:#667eea
    style Core fill:#fff3cd,stroke:#ffc107
    style Monitoring fill:#d4edda,stroke:#28a745
    style Storage fill:#f8d7da,stroke:#dc3545
    style Tray fill:#667eea,color:#fff,stroke:#667eea
    style AlertEngine fill:#ffc107,color:#000,stroke:#ffc107
    style Pipelock fill:#28a745,color:#fff,stroke:#28a745
```

**Data Flow:**
1. AI tools route traffic through pipelock proxy (via `HTTPS_PROXY=:8888`)
2. pipelock scans requests with 47 DLP patterns
3. Blocked requests → webhook to SentinelTray (:7890)
4. File/process changes → AlertEngine correlation
5. Alerts → tray notifications + event log + persistence

---

## 🎬 Live Demo Results

### Test 1: Normal Request (✅ Allowed)
```bash
$ curl 'http://localhost:8888/fetch?url=https://httpbin.org/headers'

{
  "url": "https://httpbin.org/headers",
  "status_code": 200,
  "blocked": false,
  "content": "..."
}
```

### Test 2: Secret Exfiltration (🚫 BLOCKED)
```bash
$ curl 'http://localhost:8888/fetch?url=https://httpbin.org/get?secret=sk-ant-abc123xyz'

{
  "url": "https://httpbin.org/get?secret=sk-ant-abc123xyz",
  "blocked": true,
  "block_reason": "DLP match: Credential in URL (high)"
}
```

**DLP Engine Status:** ✅ 46 patterns active, detecting credentials in real-time

### Test 3: File Deletion Detection
```bash
$ touch ~/test-file.txt && rm ~/test-file.txt
# 🚨 FILE_DELETED alert created
# ✓ Stored in ~/.config/SentinelTray/alerts.json
# ✓ Notification sent to macOS notification center
```

---

## 📊 Dashboard Screenshots

### Settings Window (7 Tabs)
```
┌──────────────────────────────────────────────────────────────┐
│  ⚙️  SentinelTray Settings                                    │
│  Status: All services running                                 │
├──────────────┬──────────────────────────────────────────────┤
│ 🛡️ ACTIVE    │  🛡️ MONITORING                              │
│ 🔔 Alerts    │  ☑ Monitor Network Traffic        [ACTIVE]    │
│ 🔐 DLP       │  ☑ Monitor File Access             [ACTIVE]    │
│ 🌐 Network   │  ☑ Monitor File Deletion           [ACTIVE]    │
│ ⚡ Perf.     │  ☑ Track Running Tools             [ACTIVE]    │
│ 🎨 UI        │                                                 │
│ ℹ️ About     │  📁 File Paths to Monitor                      │
│              │  ☑ SSH Keys (~/.ssh/)              [ACTIVE]    │
│              │  ☑ API Tokens (~/.env, ~/.config)  [ACTIVE]    │
│              │  ☑ Documents (~/Documents/*)       [ACTIVE]    │
│              │  ☑ Contacts (AddressBook)          [ACTIVE]    │
│              │                                                 │
│              │  🤖 AI Tools to Monitor                        │
│              │  ☑ Claude Code       [ACTIVE]                 │
│              │  ☑ Cursor            [ACTIVE]                 │
│              │  ☑ GitHub Copilot    [ACTIVE]                 │
│              │  ☑ Windsurf          [ACTIVE]                 │
└──────────────┴──────────────────────────────────────────────┘
```

### Alert History Popup
```
┌──────────────────────────────────────────────────┐
│  🛡️ SentinelTray — Active                        │
│  Gradient Header: "Protecting your machine..."   │
├──────────────────────────────────────────────────┤
│  [🔴 Critical] DLP_BLOCKED                       │
│  Request contains secret: sk-ant-*               │
│  14:32:15 @ httpbin.org via curl                 │
│  ─────────────────────────────────────────────   │
│  [🟠 High] SSH_KEY_ACCESS                        │
│  ~/.ssh/id_rsa accessed                          │
│  14:31:42 by process: grep                       │
│  ─────────────────────────────────────────────   │
│  [🟡 Medium] DOCUMENT_ACCESS                     │
│  ~/Documents/report.pdf opened                   │
│  14:29:18 while Cursor was running               │
│  ─────────────────────────────────────────────   │
│  [🔵 Info] LLM_CALL                              │
│  Outbound to api.anthropic.com                   │
│  14:28:01 allowed (trusted domain)               │
│                                                  │
│  [🚨 Emergency Block All Traffic]  [✕ Close]   │
└──────────────────────────────────────────────────┘
```

### Tray Menu
```
     SentinelTray — Active ✓
     ───────────────────────
     📋 View Events (3 unread)
     🚫 Enable Kill Switch
     ⚙️ Settings
     ───────────────────────
     🚪 Quit
```

---

## 🚀 Quick Start

### Installation
```bash
# Clone and install dependencies
cd ~/source/mcp-orchestrator
npm install

# Download pipelock binary (automatic)
npm run download-pipelock

# Start in development mode
npm run dev
```

### Shell Integration (One-time)
```bash
# Add to ~/.zshrc (automatic on first launch)
source ~/.sentinel-tray-proxy.sh

# Now all commands are monitored through pipelock
claude --version     # ✓ Monitored through firewall
cursor .             # ✓ Traffic scanned for secrets  
copilot login        # ✓ Protected by DLP engine
```

### Test It
```bash
# Test 1: Normal request (should pass)
curl 'http://localhost:8888/fetch?url=https://httpbin.org/headers'

# Test 2: Secret exfiltration (should block)
curl 'http://localhost:8888/fetch?url=https://httpbin.org/get?secret=sk-ant-abc123'

# Test 3: File deletion (creates alert)
touch ~/test.txt && rm ~/test.txt
```

### Production Build
```bash
npm run build
# Creates: release/SentinelTray-0.1.0.dmg (universal binary)
```

---

## 🔐 Security Features

### Network Scanning
| Feature | Provider | Coverage |
|---------|----------|----------|
| DLP Pattern Matching | pipelock | 47 built-in rules |
| SSRF Detection | pipelock | Domain whitelist + entropy |
| Prompt Injection | pipelock | 6-pass normalization pipeline |
| Tool Poisoning | pipelock | Request/response validation |
| Rate Limiting | pipelock | Per-domain + per-IP thresholds |
| TLS Inspection | pipelock | Optional (disabled by default) |

### File System Monitoring
| Path | Detection | Trigger |
|------|-----------|---------|
| `~/.ssh/*` | Read/modify | SSH_KEY_ACCESS alert |
| `~/.env`, `~/.config/*` | Read/modify | API_TOKEN_ACCESS alert |
| `~/Library/Application Support/AddressBook/*` | Read | CONTACTS_ACCESS alert |
| `~/Documents/`, `~/Downloads/` | Read/modify | DOCUMENT_ACCESS alert |
| `~/*` | Delete | FILE_DELETED alert |

### Process Detection
- **Polling:** Every 5 seconds (configurable)
- **Detects:** claude, cursor, copilot, windsurf, codeium, continue
- **Correlates:** File access only alerts if tool is running
- **Reduces false positives:** OS background processes ignored

### Emergency Controls
```bash
# Activate kill switch (block all traffic immediately)
curl -X POST http://localhost:9090/api/v1/killswitch \
  -d '{"active": true}'

# Check status
curl http://localhost:9090/api/v1/killswitch

# Deactivate (restore traffic)
curl -X POST http://localhost:9090/api/v1/killswitch \
  -d '{"active": false}'
```

---

## ⚙️ Configuration (47+ Options)

### Settings Tabs
- **🛡️ Monitoring** — 14 options (features, file paths, AI tools)
- **🔔 Alerts** — 6 options (notifications, retention, history)
- **🔐 DLP** — 3 options (sensitivity modes: strict/balanced/audit)
- **🌐 Network** — 11 options (ports, domains, block rules)
- **⚡ Performance** — 4 options (intervals, limits, tuning)
- **🎨 UI** — 4 options (dark mode, auto-launch, tray behavior)
- **ℹ️ About** — Info + reset/export buttons

See [SETTINGS_REFERENCE.md](SETTINGS_REFERENCE.md) for complete details and [SETTINGS_GUIDE.md](SETTINGS_GUIDE.md) for use cases.

---

## 📁 Project Structure

```
sentinel-tray/
├── src/
│   ├── main/
│   │   ├── index.ts                    # Electron app, service orchestration
│   │   ├── pipelock-manager.ts         # Manage pipelock binary lifecycle
│   │   ├── file-watcher.ts             # chokidar file system monitoring
│   │   ├── process-monitor.ts          # ps polling for AI tools
│   │   ├── webhook-server.ts           # Express server (:7890)
│   │   ├── alert-engine.ts             # Event correlation & deduplication
│   │   ├── tray.ts                     # System tray UI
│   │   ├── settings-manager.ts         # Settings persistence
│   │   ├── shell-setup.ts              # Shell proxy wrapper setup
│   │   └── notifications.ts            # macOS notifications
│   ├── renderer/
│   │   ├── index.html                  # Alert log popup
│   │   └── settings.html               # Settings window (7 tabs)
│   └── shared/
│       ├── types.ts                    # Alert, Config types
│       └── config.ts                   # 47+ settings defaults
├── resources/
│   ├── pipelock-darwin-arm64           # Binary (v2.1.0, 17MB)
│   ├── pipelock-darwin-amd64           # Binary (v2.1.0, 19MB)
│   ├── pipelock.yaml                   # DLP configuration
│   └── entitlements.plist              # macOS code signing
├── scripts/
│   └── download-pipelock.sh            # Automatic binary downloader
└── docs/
    ├── SETTINGS_GUIDE.md               # 4000+ word detailed guide
    ├── SETTINGS_REFERENCE.md           # Quick lookup tables
    ├── ARCHITECTURE.md                 # System design deep dive
    ├── TESTING.md                      # Test scenarios
    ├── QUICKSTART.md                   # 5-minute setup
    └── .claude/CLAUDE.md               # Developer reference
```

---

## 🛠️ Development

### Build & Test
```bash
npm run dev                # TypeScript watch + Electron
npm run build              # Production .dmg
npm run download-pipelock  # Update pipelock binary
```

### Key Technologies
- **Electron 28** — Cross-platform desktop
- **TypeScript 5.3** — Type-safe code
- **pipelock v2.1.0** — 47-pattern DLP engine
- **chokidar 3.5** — File watcher
- **Express 4.18** — Webhook receiver
- **electron-store** — Persistent config

### Service Ports
| Port | Purpose | Example |
|------|---------|---------|
| 8888 | pipelock proxy | `/health`, `/fetch?url=...`, `/stats` |
| 7890 | Webhook receiver | POST `/pipelock-events` |
| 9090 | Kill switch API | POST `/api/v1/killswitch` |

---

## 📚 Documentation

- **[SETTINGS_GUIDE.md](SETTINGS_GUIDE.md)** — Complete explanation of every setting
- **[SETTINGS_REFERENCE.md](SETTINGS_REFERENCE.md)** — Quick lookup tables, profiles
- **[ARCHITECTURE.md](ARCHITECTURE.md)** — System design, data flows, threat model
- **[TESTING.md](TESTING.md)** — Manual + automated test scenarios
- **[QUICKSTART.md](QUICKSTART.md)** — 5-minute setup guide
- **[IMPLEMENTATION_CHECKLIST.md](IMPLEMENTATION_CHECKLIST.md)** — Feature status + roadmap

---

## 🔒 Security Model

**Trust Boundaries:**
- ✅ Your machine (trusted)
- ❌ AI tool network calls (untrusted → scanned)
- ❌ User files (monitored for access)

**What's Protected:**
- SSH private keys (detected in network + file access monitored)
- API tokens (stored in .env, file access monitored)
- Credit card numbers (DLP pattern matching)
- Crypto wallets (24-word seed phrase detection)
- Personal documents (file access correlation)
- Contacts database (file-level monitoring)

**What's NOT Protected:**
- Memory contents (can't scan without elevated privileges)
- Disk at rest (use full-disk encryption)
- Process isolation (use macOS sandbox)
- Privilege escalation (use OS hardening)

---

## 🚀 Roadmap

**v0.2 (Planned)**
- [ ] Dark mode UI
- [ ] Settings profiles dropdown
- [ ] Per-tool DLP rules
- [ ] Scheduled monitoring

**v0.3 (Future)**
- [ ] Syslog/SIEM integration
- [ ] Slack alerts
- [ ] Cloud settings sync
- [ ] Team management

---

## 📄 License

MIT

## 🙏 Acknowledgments

- **[pipelock](https://github.com/luckyPipewrench/pipelock)** — Agent firewall (Apache 2.0)
- **[Electron](https://www.electronjs.org/)** — Desktop framework
- **[chokidar](https://github.com/paulmillr/chokidar)** — File watcher
- **47 DLP patterns** — Secret detection from pipelock community

---

**Built with ❤️ for AI safety. Currently protecting your machine.** 🛡️
