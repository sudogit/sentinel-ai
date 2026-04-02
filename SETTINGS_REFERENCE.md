# ⚙️ SentinelTray Settings — Quick Reference

## 🛡️ Monitoring Tab

### Monitoring Features
| Setting | Default | Type | Effect |
|---------|---------|------|--------|
| Monitor Network Traffic | ON | Toggle | Scan outbound requests for secrets |
| Monitor File Access | ON | Toggle | Alert on file access |
| Monitor File Deletion | ON | Toggle | Alert on file deletions |
| Track Running Tools | ON | Toggle | Detect running AI tools |

### File Paths to Monitor
| Setting | Default | Type | Watches |
|---------|---------|------|---------|
| SSH Keys | ON | Toggle | ~/.ssh/* (private keys) |
| API Tokens | ON | Toggle | ~/.env, ~/.config/* |
| Documents | ON | Toggle | ~/Documents, ~/Downloads, ~/Desktop |
| Contacts | ON | Toggle | ~/Library/Application Support/AddressBook |

### AI Tools to Monitor
| Tool | Default | Type | Detects |
|------|---------|------|---------|
| Claude Code | ON | Toggle | `claude` process |
| Cursor | ON | Toggle | `cursor` process |
| GitHub Copilot | ON | Toggle | `copilot` process |
| Windsurf | ON | Toggle | `windsurf` process |
| Codeium | ON | Toggle | `codeium` process |
| Continue | ON | Toggle | `continue` process |
| Custom Tools | Empty | List | Custom tool names |

---

## 🔔 Alerts Tab

### Notification Settings
| Setting | Default | Type | Behavior |
|---------|---------|------|----------|
| Show Notifications | ON | Toggle | Send macOS notifications |
| Sound Enabled | ON | Toggle | Play sound on alert |
| Auto-open Popup | ON | Toggle | Open window on critical alerts |
| Critical Alerts Only | OFF | Toggle | Hide low/medium severity |

### Alert History
| Setting | Default | Type | Notes |
|---------|---------|------|-------|
| Retention Period | 30 days | Number | Keep alerts for N days |
| Clear Old Alerts | - | Button | Remove alerts > N days |
| Clear All Alerts | - | Button | Delete all alerts (undo: no) |

---

## 🔐 DLP Tab

### Detection Sensitivity
| Mode | Sensitivity | False Positives | When to Use |
|------|-------------|-----------------|------------|
| **Strict** | Very High | High | High-security environments |
| **Balanced** | Medium | Low | Default, most users |
| **Audit** | Low (log only) | None | Testing/evaluation |

### DLP Rules
| Setting | Default | Type | Effect |
|---------|---------|------|--------|
| Block Secret Requests | ON | Toggle | Block requests with secrets |
| Log Only Mode | OFF | Toggle | Log without blocking |

### What's Detected (47 patterns)
```
API Keys:          sk-* (OpenAI, Anthropic, etc)
SSH Keys:          -----BEGIN PRIVATE KEY-----
Database:          postgresql://, mongodb+srv://
Crypto:            BIP-39 seed phrases, private keys
Financial:         Credit cards (Luhn), IBAN, routing #
OAuth:             Bearer tokens, access tokens
```

---

## 🌐 Network Tab

### Network Configuration
| Setting | Default | Type | Range | Purpose |
|---------|---------|------|-------|---------|
| Proxy Port | 8888 | Number | 1024-65535 | pipelock proxy |
| Webhook Port | 7890 | Number | 1024-65535 | Event receiver |
| Kill Switch Port | 9090 | Number | 1024-65535 | Emergency API |
| Block All by Default | OFF | Toggle | - | Start blocked |

### Allowed Domains (DLP Whitelist)
| Domain | Pre-configured? | Blocks Secrets? |
|--------|-----------------|-----------------|
| api.anthropic.com | ✓ | Yes |
| api.openai.com | ✓ | Yes |
| api.github.com | ✓ | Yes |
| platform.openai.com | ✓ | Yes |
| api.claude.ai | ✓ | Yes |
| claude.ai | ✓ | Yes |
| *custom* | No | Yes |

**⚠️ Note:** Whitelisted domains skip URL checking but still block requests with secrets.

---

## ⚡ Performance Tab

### Performance Tuning
| Setting | Default | Type | Range | Impact |
|---------|---------|------|-------|--------|
| File Watcher Enabled | ON | Toggle | - | Monitor filesystem |
| Process Check Interval | 5000ms | Number | 1000-30000 | Higher = less CPU |
| Alert Dedup Window | 30000ms | Number | 5000-60000 | Prevent duplicates |
| Max Stored Alerts | 500 | Number | 100-5000 | Memory usage |

### Performance Reference
```
Memory (idle):       ~80-120 MB (main) + 30-50 MB (pipelock)
CPU (idle):          <1%
CPU (high activity): 5-10%
Disk (500 alerts):   ~1-2 MB
File watcher limit:  ~1000 events/sec
```

---

## 🎨 UI Tab

### Appearance & Behavior
| Setting | Default | Type | Effect |
|---------|---------|------|--------|
| Dark Mode | OFF | Toggle | Dark theme (coming soon) |
| Auto-launch on Startup | ON | Toggle | Start on Mac boot |
| Minimize to Tray | ON | Toggle | Close = minimize |
| Settings Always on Top | OFF | Toggle | Keep window on top |

---

## 📊 Settings Profiles

### Paranoid (Max Security)
```
Monitoring:         ALL ON
DLP Mode:          Strict
Block Secrets:     ON
Notifications:     ON (all)
Auto-open Popup:   ON
Allowed Domains:   Minimal (essential only)
```

### Production (Balanced)
```
Monitoring:         ALL ON
DLP Mode:          Balanced
Block Secrets:     ON
Notifications:     ON (critical)
Auto-open Popup:   ON (critical)
Alerts Only:       OFF
Retention:         30 days
```

### Development (Testing)
```
Monitoring:         ALL ON
DLP Mode:          Audit (log only)
Block Secrets:     OFF
Notifications:     OFF
Auto-open Popup:   OFF
Critical Only:     ON
Retention:         7 days
```

### Night Shift (No Notifications)
```
Show Notifications: OFF
Sound:              OFF
Auto-open Popup:    OFF
(All monitoring ON)
```

---

## 🎛️ Settings Hierarchy

```
Monitoring (Priority 1: What to watch?)
├─ Monitoring Features (network, files, processes)
├─ File Paths (ssh, tokens, docs, contacts)
└─ AI Tools (claude, cursor, copilot, custom)
        ↓
DLP (Priority 2: What to block?)
├─ Detection Sensitivity (strict/balanced/audit)
├─ Block Secrets (yes/no)
└─ Patterns (47 built-in)
        ↓
Alerts (Priority 3: How to notify?)
├─ Notification Method (popup, sound, badges)
├─ Severity Filter (all/critical only)
└─ History (retention, export)
        ↓
Network (Priority 4: Where to send?)
├─ Proxy Ports (8888, 7890, 9090)
└─ Allowed Domains (whitelist)
        ↓
Performance (Priority 5: How fast?)
├─ Check Intervals (process, dedup)
├─ History Limits (max alerts)
└─ CPU/Memory Tuning
```

---

## 🔄 Quick Toggle Groups

### "Monitoring Everything" Mode
```javascript
Monitor Network Traffic:   ON
Monitor File Access:       ON
Monitor File Deletion:     ON
Track Running Tools:       ON
SSH Keys:                  ON
API Tokens:               ON
Documents:                ON
Contacts:                 ON
All AI Tools:             ON
```

### "Lightweight" Mode
```javascript
Monitor Network Traffic:   ON
Monitor File Access:       ON
Monitor File Deletion:     OFF
Track Running Tools:       OFF
SSH Keys:                  ON
API Tokens:               ON
Documents:                OFF
Contacts:                 OFF
Selected AI Tools Only:    ON
```

### "Do Not Disturb" Mode
```javascript
Show Notifications:        OFF
Sound Enabled:            OFF
Auto-open Popup:          OFF
Critical Alerts Only:     ON
(Monitoring still ON)
```

---

## 📈 Settings Impact Matrix

| Setting | CPU Impact | Memory Impact | Alert Volume |
|---------|-----------|---------------|--------------|
| Process Check Interval ↓ | ↑ High | Minimal | ↑↑ |
| File Watcher Disabled | ↓↓ | ↓ | ↓↓ |
| Alert Dedup Window ↑ | Minimal | Minimal | ↓ |
| DLP Mode: Strict | ↑ | Minimal | ↑↑ |
| Monitor Everything | ↑ | ↑ | ↑↑ |

---

## 💾 Storage & Configuration Files

| File | Location | Purpose | Size |
|------|----------|---------|------|
| Settings | `~/.config/SentinelTray/settings.json` | All toggles & options | ~2KB |
| Alerts | `~/.config/SentinelTray/alerts.json` | Alert history | ~1-2MB |
| DLP Config | `~/.config/SentinelTray/pipelock.yaml` | pipelock rules | ~5KB |
| Shell Proxy | `~/.sentinel-tray-proxy.sh` | Shell functions | ~1KB |

**Backup all except alerts:**
```bash
tar czf sentinel-backup.tar.gz ~/.config/SentinelTray/settings.json ~/.config/SentinelTray/pipelock.yaml ~/.sentinel-tray-proxy.sh
```

---

## 🆘 Common Setting Changes

### "I want fewer notifications"
1. Alerts tab → Disable "Show Notifications"
2. Alerts tab → Enable "Critical Alerts Only"

### "App is using too much CPU"
1. Performance tab → Increase "Process Check Interval" to 10000
2. Performance tab → Disable "File Watcher Enabled"

### "I trust this domain"
1. Network tab → Enter domain in text field
2. Click "Add"

### "I'm testing SentinelTray"
1. DLP tab → Switch to "Audit" mode
2. This logs without blocking

### "Start fresh"
1. About tab → Click "Reset to Defaults"
2. Confirm

---

## 🔐 Security Notes

⚠️ **Never disable:**
- Block Secret Requests (unless testing)
- Monitor Network Traffic (your main defense)

⚠️ **Be careful with:**
- Whitelist domains (don't over-whitelist)
- Log Only mode (in production)
- Disable notifications (might miss alerts)

✅ **Safe to disable:**
- File watcher (if on network drives)
- Process tracking (if you don't care who's running)
- Contact monitoring (if you have no contacts)

---

## 📖 For More Information

- **Detailed guide:** See `SETTINGS_GUIDE.md`
- **Configuration file:** Edit `~/.config/SentinelTray/pipelock.yaml`
- **DLP patterns:** See DLP tab in settings, or pipelock GitHub
- **Architecture:** See `ARCHITECTURE.md`
