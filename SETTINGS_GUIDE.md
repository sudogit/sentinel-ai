# 🎛️ SentinelTray Settings Guide

Complete reference for all configuration options and toggles in the SentinelTray settings window.

## Settings Window Sections

### 1️⃣ Monitoring Tab 🛡️

Control which security features are enabled.

#### Monitoring Features
- **Monitor Network Traffic** — Scan outbound requests for secrets (via pipelock proxy)
- **Monitor File Access** — Alert when sensitive files are accessed
- **Monitor File Deletion** — Alert when files are deleted
- **Track Running Tools** — Keep track of which AI tools are currently running

#### File Paths to Monitor
- **SSH Keys (~/.ssh/)** — Alert if private keys are accessed
- **API Tokens (~/.env, ~/.config)** — Alert on config file access
- **Documents** — Monitor ~/Documents, ~/Downloads, ~/Desktop
- **Contacts** — Alert if AddressBook is accessed

#### AI Tools to Monitor
- Claude Code
- Cursor
- GitHub Copilot
- Windsurf
- Codeium
- Continue
- Custom tool names (add your own)

**Use case:** Disable monitoring for specific tools (e.g., trusted local IDE) or add custom AI tool names.

---

### 2️⃣ Alerts Tab 🔔

Configure how you're notified of suspicious activity.

#### Alert Notifications
- **Show Notifications** — Send macOS system notifications
- **Sound Enabled** — Play alert sound
- **Auto-open Popup** — Automatically open alert window on critical alerts
- **Critical Alerts Only** — Ignore low/medium severity alerts

#### Alert History
- **Retention Period** — Keep alerts for N days (default: 30)
- **Clear Old Alerts** — Remove alerts older than retention period
- **Clear All** — Delete all alerts (cannot undo)

**Use case:** 
- Disable notifications if in focus mode, keep only critical alerts
- Adjust retention to balance storage vs. audit trail

---

### 3️⃣ DLP Tab 🔐

Control secret detection sensitivity and behavior.

#### Detection Sensitivity
Choose how aggressively to detect secrets:

- **Strict** — Maximum sensitivity, catches more false positives
  - Entropy thresholds: very low
  - Additional evasion detection
  - Best for: high-security environments

- **Balanced** (default) — Catches most real secrets, fewer false positives
  - Entropy thresholds: medium
  - Standard pattern matching
  - Best for: most users

- **Audit** — Log-only mode, don't block
  - No blocking, just logging
  - Best for: testing/evaluation

#### DLP Rules
- **Block Secret Requests** — Actively block requests containing detected secrets
- **Log Only Mode** — Log secrets without blocking (for testing pipelock)

**What's detected (47 patterns):**
- API keys (Anthropic, OpenAI, AWS, Azure, GitHub)
- SSH private keys
- Database connection strings
- Bitcoin/Ethereum private keys
- OAuth tokens
- Credit card numbers
- IBAN/bank routing numbers
- BIP-39 seed phrases

**Use case:**
- Start with "Audit" mode to test what gets detected
- Switch to "Balanced" + "Block" for production use
- Use "Strict" if you're paranoid about exfiltration

---

### 4️⃣ Network Tab 🌐

Configure proxy and network behavior.

#### Network Configuration
- **Proxy Port** — pipelock proxy listening port (default: 8888)
- **Webhook Port** — Event receiver port (default: 7890)
- **Kill Switch Port** — Emergency control API (default: 9090)
- **Block All by Default** — Start with all traffic blocked

#### Allowed Domains (Bypass DLP)
Domains that will NOT be scanned for secrets (whitelist).

**Pre-configured:**
- api.anthropic.com
- api.openai.com
- api.github.com
- platform.openai.com
- api.claude.ai
- claude.ai

**Why bypass?** These are trusted API endpoints; we still block if secrets are detected, but we allow normal traffic.

**Add custom domains:**
```
Enter domain → Click "Add" → Added to whitelist
Remove: Click ✕ on domain tag
```

**⚠️ Warning:** Whitelisting domains doesn't disable DLP for them; secrets are still blocked.

**Use case:**
- Add your company's internal API endpoint
- Add proxy or VPN domains
- Add services you trust completely

---

### 5️⃣ Performance Tab ⚡

Tune for your machine's resources.

#### Performance Tuning
- **File Watcher Enabled** — Monitor file system events
- **Process Check Interval** — How often to poll for running tools (ms)
  - Default: 5000ms (5 seconds)
  - Lower = more responsive but higher CPU
  - Higher = less CPU but slower detection
  
- **Alert Dedup Window** — Prevent duplicate alerts (ms)
  - Default: 30000ms (30 seconds)
  - Identical alerts within this window are merged
  
- **Max Stored Alerts** — Keep this many alerts in history
  - Default: 500 alerts
  - Older alerts are pruned automatically

**Use case:**
- On older Mac: increase intervals, lower max alerts
- On fast Mac: decrease intervals for faster detection
- High file activity: increase dedup window to reduce noise

**Performance impact:**
```
Memory: ~80-120 MB main + 30-50 MB pipelock
CPU: <1% idle, 5-10% during file activity
Disk: ~1-2 MB for 500 alerts
```

---

### 6️⃣ UI Tab 🎨

Appearance and behavior settings.

#### User Interface
- **Dark Mode** — Use dark theme (coming soon)
- **Auto-launch on Startup** — Start SentinelTray when Mac boots
- **Minimize to Tray** — Close button minimizes instead of quitting
- **Settings Always on Top** — Keep settings window above others

**Use case:**
- Enable auto-launch for continuous monitoring
- Enable minimize-to-tray to keep app in background
- Disable always-on-top if it's annoying

---

### 7️⃣ About Tab ℹ️

Information, links, and bulk operations.

#### Information
- Version number
- Electron version
- pipelock version (auto-downloaded)

#### Bulk Operations
- **Reset to Defaults** — Revert all settings (cannot undo)
- **Export Settings** — Save settings to JSON file

---

## Common Configurations

### Paranoid Mode (Maximum Security)
```yaml
DLP Mode: Strict
Block Secrets: ON
Auto-open Popup: ON
Monitor All: ON
Allowed Domains: (minimal)
```
**Best for:** High-security, sensitive environments

### Production Mode (Balanced)
```yaml
DLP Mode: Balanced
Block Secrets: ON
Auto-open Popup: ON (critical alerts)
Critical Alerts Only: OFF
Monitor Network/Files/Processes: ON
Process Interval: 5000ms
Retention: 30 days
```
**Best for:** Most users, good balance

### Development Mode (Relaxed)
```yaml
DLP Mode: Audit (log only)
Block Secrets: OFF
Auto-open Popup: OFF
Notifications: OFF
Sound: OFF
Critical Alerts Only: ON
Retention: 7 days
```
**Best for:** Testing, learning about what gets detected

### Night Shift Mode (No Notifications)
```yaml
Show Notifications: OFF
Sound: OFF
Auto-open Popup: OFF
(All monitoring still ON)
```
**Best for:** Deep work, leaving app running

---

## Advanced Configuration

### Custom AI Tools
Add tool names that aren't pre-configured:
1. Go to **Monitoring** tab
2. Scroll to "AI Tools to Monitor"
3. They're detected via process name matching

**Format:** Exact command name (e.g., `my-custom-agent`)

### Custom File Paths
Currently only file path *types* are configurable (SSH, .env, Documents, Contacts).

**To add custom paths, edit pipelock.yaml:**
```yaml
# ~/.config/SentinelTray/pipelock.yaml
watch_paths:
  - /path/to/custom/sensitive/dir
```

### Export Settings
Useful for:
- Backing up configuration
- Sharing settings between machines
- Auditing what's configured

**Exported as:** JSON file with all settings

**Import:** Currently manual (copy values from JSON)

---

## Troubleshooting

### Too Many Alerts?
1. Increase **Alert Dedup Window** (Performance tab)
2. Enable **Critical Alerts Only** (Alerts tab)
3. Increase **Process Check Interval** (Performance tab)

### Missed Alerts?
1. Lower **Process Check Interval** (Performance tab)
2. Enable **Auto-open Popup** (Alerts tab)
3. Ensure **Show Notifications** is ON (Alerts tab)

### Performance Issues?
1. Disable **File Watcher** (Performance tab)
2. Disable **Process Tracking** (Monitoring tab)
3. Lower **Max Stored Alerts** (Performance tab)
4. Increase intervals (Performance tab)

### False Positives?
1. Switch to **Balanced** DLP mode (DLP tab)
2. Add trusted domains to **Allowed Domains** (Network tab)
3. Switch to **Audit** mode temporarily to see what's blocked (DLP tab)

---

## Settings Storage

### Location
```
~/.config/SentinelTray/settings.json
```

### What's Stored
- All toggles and selections
- Custom domain list
- File retention settings
- Performance tuning values

### What's NOT Stored
- Alert history (separate file)
- pipelock configuration (pipelock.yaml)
- Shell proxy setup (.sentinel-tray-proxy.sh)

### Resetting
**Complete reset:**
1. Settings tab → About → "Reset to Defaults"
2. OR manually delete: `rm ~/.config/SentinelTray/settings.json`

---

## IPC Handlers (Developer Reference)

Available IPC methods for extending the app:

```typescript
// Get all settings
await window.electronAPI.getSettings()

// Save individual setting
await window.electronAPI.saveSetting(key, value)

// DLP mode
await window.electronAPI.setDlpMode('strict' | 'balanced' | 'audit')

// Allowed domains
await window.electronAPI.addAllowedDomain(domain)
await window.electronAPI.removeAllowedDomain(domain)

// Alert management
await window.electronAPI.clearAlerts()      // Old alerts
await window.electronAPI.clearAllAlerts()   // All alerts

// Bulk operations
await window.electronAPI.resetSettings()
await window.electronAPI.exportSettings(json)
await window.electronAPI.openUrl(url)
```

---

## Tips & Best Practices

✅ **DO:**
- Review settings monthly
- Keep alerts for 30+ days for audit trail
- Enable auto-launch for always-on monitoring
- Test in "Audit" mode before switching to "Block"
- Export settings regularly for backup

❌ **DON'T:**
- Set retention to 0 (keeps nothing)
- Lower process interval to <1000ms (excessive CPU)
- Whitelist all domains (defeats the purpose)
- Leave in "Log Only" mode for production

---

## What's Coming in Future Versions

- [ ] Dark mode UI
- [ ] Per-tool block rules
- [ ] Syslog/SIEM integration settings
- [ ] Schedule-based monitoring (e.g., disable monitoring 9-5)
- [ ] Custom webhook endpoints for alerts
- [ ] Settings sync across machines
- [ ] Import/export settings JSON
