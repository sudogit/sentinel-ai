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
        Claude["Claude Code<br/>HTTPS_PROXY=:8888"]
        Cursor["Cursor<br/>HTTPS_PROXY=:8888"]
        Copilot["GitHub Copilot<br/>shell wrapper"]
    end
    
    subgraph Monitor["🛡️ SentinelTray Electron (Tray-Only)"]
        Tray["📍 System Tray Icon<br/>🛡️ Emoji Shield<br/>Menu Bar Only"]
        TrayMenu["📋 Tray Dropdown<br/>Alert List<br/>with Submenus"]
    end
    
    subgraph Core["Core Services"]
        AlertEngine["🧠 Alert Engine<br/>• Correlate events<br/>• Deduplicate 30s<br/>• Severity assign"]
        WebhookServer["🔗 Webhook Server<br/>:7890 receive events<br/>from pipelock"]
        PipelockMgr["⚙️ Pipelock Manager<br/>Spawn/monitor<br/>auto-restart"]
    end
    
    subgraph Monitoring["📡 Monitoring Layer"]
        FileWatcher["📁 File Watcher<br/>~/.ssh/, .env<br/>~/Documents"]
        ProcessMon["🤖 Process Monitor<br/>Poll ps aux<br/>Detect AI tools"]
        Pipelock["🔐 pipelock Proxy<br/>:8888 HTTPS<br/>46 DLP patterns<br/>real-time blocking"]
    end
    
    subgraph Storage["💾 Storage"]
        Config["pipelock.yaml"]
        Alerts["alerts.json"]
    end
    
    Claude -->|route through proxy| Pipelock
    Cursor -->|route through proxy| Pipelock
    Copilot -->|route through proxy| Pipelock
    
    Pipelock -->|blocked events| WebhookServer
    
    WebhookServer -->|events| AlertEngine
    FileWatcher -->|file events| AlertEngine
    ProcessMon -->|process state| AlertEngine
    
    AlertEngine -->|create alert| Tray
    AlertEngine -->|show in menu| TrayMenu
    AlertEngine -->|persist| Alerts
    
    PipelockMgr -->|manages| Pipelock
    
    Config -->|config| Pipelock
    
    style User fill:#f9f9f9,stroke:#999
    style Monitor fill:#e8f4f8,stroke:#667eea
    style Core fill:#fff3cd,stroke:#ffc107
    style Monitoring fill:#d4edda,stroke:#28a745
    style Storage fill:#f8d7da,stroke:#dc3545
    style Tray fill:#667eea,color:#fff,stroke:#667eea
    style TrayMenu fill:#667eea,color:#fff,stroke:#667eea
    style AlertEngine fill:#ffc107,color:#000,stroke:#ffc107
    style Pipelock fill:#28a745,color:#fff,stroke:#28a745
```

**Data Flow:**
1. AI tools route traffic through pipelock proxy (via `HTTPS_PROXY=:8888`)
2. pipelock scans requests with 46 DLP patterns, blocks credentials in real-time
3. Blocked requests → webhook to SentinelTray (:7890)
4. WebhookServer emits events to AlertEngine
5. AlertEngine creates timestamped alerts with full context
6. Alerts displayed in tray dropdown menu (click 🛡️ shield) with submenus for details
7. Alerts persisted to `~/.config/SentinelTray/alerts.json`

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

## 📊 Tray UI

### Tray Dropdown Menu (Click 🛡️ Shield)
```
┌─────────────────────────────────────────────────┐
│ SentinelTray — Active                           │
├─────────────────────────────────────────────────┤
│ 📋 Recent Alerts (5)                            │
│                                                 │
│ 🔴 DLP_BLOCKED ───────────────────────────▶ ↦  │
│    api.anthropic.com @ 20:22:37                │
│                                                 │
│ 🔴 DLP_BLOCKED ───────────────────────────▶ ↦  │
│    aws.amazon.com @ 20:22:06                   │
│                                                 │
│ 🔴 DLP_BLOCKED ───────────────────────────▶ ↦  │
│    github.com @ 20:22:05                       │
│                                                 │
│ 🟠 DLP_BLOCKED ───────────────────────────▶ ↦  │
│    example.com @ 20:19:54                      │
│                                                 │
│ 🟠 DLP_BLOCKED ───────────────────────────▶ ↦  │
│    api.openai.com @ 20:19:52                   │
├─────────────────────────────────────────────────┤
│ 🚫 Enable Kill Switch                           │
│ 🚪 Quit                                         │
└─────────────────────────────────────────────────┘
```

### Alert Submenu (Click Any Alert)
```
┌─────────────────────────────────────────────────┐
│ 🔴 DLP_BLOCKED ✓                                │
├─────────────────────────────────────────────────┤
│ 📝 Details                                      │
│ Type: DLP_BLOCKED                               │
│ Severity: CRITICAL                              │
│ Time: 2026-04-03 20:22:37                       │
├─────────────────────────────────────────────────┤
│ 📍 Source: api.anthropic.com                    │
│ ℹ️ DLP pattern detected: Anthropic API Key      │
│ 🔍 Pattern: sk-ant-abc123def456ghi789           │
│ 🔗 URL: https://api.anthropic.com/v1/messages  │
│ 🌐 Domain: api.anthropic.com                    │
└─────────────────────────────────────────────────┘
```

### Menu Bar Icon
- **🛡️** Single emoji shield (macOS menu bar top-right)
- **No dock icon** - Tray-only application
- Click shield to expand dropdown
- Status updates in real-time as alerts occur

---

## 🚀 Quick Start

### Installation & Launch
```bash
# Clone and install
git clone git@github.com:sudogit/sentinel-ai.git
cd sentinel-ai
npm install

# Download pipelock binary (automatic)
npm run download-pipelock

# Start the firewall
npm start
```

**That's it!** 🛡️ will appear in your macOS menu bar.

### Test the Firewall
```bash
# Test 1: Normal request (should pass)
curl 'http://localhost:8888/fetch?url=https://httpbin.org/headers'
# Result: {"status_code": 200, "blocked": false}

# Test 2: Secret exfiltration (should BLOCK)
curl 'http://localhost:8888/fetch?url=https://httpbin.org/get?secret=sk-ant-abc123'
# Result: {"blocked": true, "block_reason": "DLP match: Credential in URL (high)"}
```

### Monitor Your AI Tools
Click the **🛡️** shield in your menu bar to see real-time alerts as:
- Claude Code makes API calls
- Cursor accesses sensitive files
- Copilot attempts credential exfiltration

### Production Build
```bash
npm run build
# Creates: release/SentinelTray-*.dmg (universal macOS binary)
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

## ⚙️ Configuration

### Customize via Files
Edit these files directly (auto-reload on change):

**pipelock.yaml** (`~/.config/SentinelTray/pipelock.yaml`)
```yaml
mode: balanced                    # strict/balanced/audit
allowed_domains:
  - api.anthropic.com
  - api.openai.com
  - api.github.com
```

**alerts.json** (`~/.config/SentinelTray/alerts.json`)
- Persistent alert history (auto-managed)
- Max 500 stored alerts
- Cleared on user request

See [SETTINGS_REFERENCE.md](SETTINGS_REFERENCE.md) for configuration details.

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
