# ⚙️ SentinelTray Settings System — Complete Index

## Quick Navigation

| Document | Length | Purpose |
|----------|--------|---------|
| **SETTINGS_REFERENCE.md** | 2000 words | **START HERE** — Quick lookup tables for all settings |
| **SETTINGS_GUIDE.md** | 4000 words | Detailed explanation of every setting & use cases |
| **SETTINGS_UI_LAYOUT.md** | 2000 words | Visual mockups & ASCII diagrams of UI |
| **SETTINGS_INDEX.md** | This file | Navigation & architecture overview |

---

## What's Been Built

### Code Files
```
src/shared/config.ts
├─ AppSettings interface (all 47+ options)
├─ defaultSettings (production values)
└─ Fully typed, 100+ lines

src/main/settings-manager.ts
├─ get/set/reset settings
├─ Nested setting updates
├─ electron-store persistence
└─ Helper methods (addAllowedDomain, setDlpMode, etc)

src/main/settings-preload.ts
├─ IPC context bridge
├─ 10 exposed API methods
└─ Type-safe communication

src/renderer/settings.html
├─ 7-tab tabbed interface
├─ 47+ interactive controls
├─ Real-time toggle/input handling
├─ Status messages & error display
└─ 1200+ lines of HTML/CSS/JS
```

### Documentation
```
SETTINGS_GUIDE.md          — Everything explained
SETTINGS_REFERENCE.md      — Tables, lookups, profiles
SETTINGS_UI_LAYOUT.md      — Visual layouts & mockups
SETTINGS_INDEX.md          — This navigation guide
```

---

## 47+ Configuration Options

### By Category

**🛡️ Monitoring (14 options)**
- 4 monitoring features (on/off toggles)
- 4 file path types (on/off toggles)
- 6 AI tools (on/off toggles)
- Custom tools list

**🔔 Alerts (6 options)**
- 4 notification controls (on/off)
- Retention period (days)
- Clear actions (buttons)

**🔐 DLP (3 options)**
- Detection mode selector (3 choices)
- Block/Log rules (on/off)

**🌐 Network (11 options)**
- 3 port numbers (1024-65535)
- Block all by default toggle
- 6 pre-configured domains
- Custom domain list (add/remove)

**⚡ Performance (4 options)**
- File watcher toggle
- Process interval (ms)
- Dedup window (ms)
- Max alerts (number)

**🎨 UI (4 options)**
- Dark mode toggle
- Auto-launch toggle
- Minimize to tray toggle
- Always on top toggle

**ℹ️ About (2 options)**
- Reset to defaults button
- Export settings button

---

## Quick Start: Using Settings

### User Perspective

1. **Click tray icon** → "Settings"
2. **Settings window opens** (full 7-tab interface)
3. **Select a tab** from sidebar
4. **Toggle/change options**
5. **Settings auto-save** to disk
6. **Status messages** show confirmation

### Developer Perspective

**Import SettingsManager:**
```typescript
import { SettingsManager } from './settings-manager';
const settings = new SettingsManager();
```

**Use in your code:**
```typescript
const dlpMode = settings.get('dlp').mode;  // 'strict'|'balanced'|'audit'
settings.setDlpMode('strict');              // Change DLP mode
settings.addAllowedDomain('api.myco.com');  // Add whitelist domain
```

**Listen to settings changes (from renderer):**
```typescript
const settings = await window.electronAPI.getSettings();
console.log(settings.alerts.showNotifications);  // true|false
```

---

## Architecture

### Data Flow
```
UI (settings.html)
    ↓ (input event)
JS Handler (toggleButton, saveSetting)
    ↓ (IPC invoke)
Preload (settings-preload.ts)
    ↓ (context bridge)
Main IPC Handler (index.ts)
    ↓ (method call)
SettingsManager
    ↓ (read/write)
electron-store
    ↓
~/.config/SentinelTray/settings.json
```

### File Structure
```
AppSettings Interface (config.ts)
    ├─ monitoring: 4 booleans
    ├─ watchPaths: 4 booleans + array
    ├─ aiTools: 6 booleans + array
    ├─ alerts: 3 booleans + 2 numbers
    ├─ dlp: 1 enum + 2 booleans + array
    ├─ network: 3 numbers + 1 boolean + array
    ├─ performance: 4 numbers/booleans
    ├─ integrations: 2 optional strings + boolean
    └─ ui: 4 booleans

Persisted to:
~/.config/SentinelTray/settings.json
(Managed by electron-store)
```

---

## Integration Points

### Which components use which settings?

```
Settings                      → Used By
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
monitoring.networkTraffic     → webhook-server, alert-engine
monitoring.fileAccess         → file-watcher
monitoring.fileDeletetion     → file-watcher
monitoring.processTracking    → process-monitor
watchPaths.*                  → file-watcher
aiTools.*                     → process-monitor (optional)
alerts.showNotifications      → notifications.ts
alerts.soundEnabled           → notifications.ts
alerts.autoOpenPopup          → index.ts (show event window)
alerts.criticalOnly           → alert-engine (filter)
dlp.mode                      → pipelock.yaml generation
dlp.blockSecrets              → pipelock config
network.allowedDomains        → pipelock config
performance.processMonitorInterval → process-monitor
performance.alertDedupeWindow → alert-engine
```

---

## How to Implement

### Step 1: Wire up IPC handlers in `src/main/index.ts`
```typescript
import { SettingsManager } from './settings-manager';
const settingsManager = new SettingsManager();

ipcMain.handle('get-settings', () => {
  return settingsManager.getAll();
});

ipcMain.handle('save-setting', (event, key, value) => {
  settingsManager.set(key, value);
});

// ... more handlers (see SETTINGS_GUIDE.md)
```

### Step 2: Add Settings to tray menu in `src/main/tray.ts`
```typescript
const menu = Menu.buildFromTemplate([
  // ... existing items
  {
    label: 'Settings',
    click: () => this.onOpenSettings()  // New handler
  }
]);
```

### Step 3: Create settings window handler in `src/main/index.ts`
```typescript
function openSettingsWindow() {
  const settingsWindow = new BrowserWindow({
    width: 800,
    height: 700,
    webPreferences: {
      preload: join(__dirname, 'settings-preload.js'),
      contextIsolation: true
    }
  });
  
  const url = isDev 
    ? 'http://localhost:3000/settings.html'
    : `file://${join(__dirname, '..', 'renderer', 'settings.html')}`;
    
  settingsWindow.loadURL(url);
}
```

### Step 4: Test all IPC methods work
```bash
npm run dev
# Click tray → Settings
# Toggle options
# Verify settings.json updates
```

---

## Common Customizations

### Add a New Setting

1. **Update `config.ts`:**
   ```typescript
   interface AppSettings {
     myNewSetting: {
       enabled: boolean;
       value: string;
     };
     // ...
   }
   
   const defaultSettings: AppSettings = {
     myNewSetting: { enabled: true, value: 'default' },
     // ...
   };
   ```

2. **Update `settings.html` (add UI):**
   ```html
   <div class="setting-item">
     <div class="setting-label">
       <span class="setting-name">My New Setting</span>
     </div>
     <input type="text" id="input-myNewSetting" value="default">
   </div>
   ```

3. **Wire in `settings.html` JavaScript:**
   ```javascript
   const input = document.getElementById('input-myNewSetting');
   input.addEventListener('change', () => {
     saveSetting('myNewSetting', input.value);
   });
   ```

4. **Use in your code:**
   ```typescript
   const value = settings.get('myNewSetting').value;
   ```

### Add a New Tab

1. Create new sidebar item in `settings.html`
2. Create corresponding `<div id="tabname" class="settings-pane">`
3. Add click handler to switch tab
4. Add settings groups with your controls

### Change Default Values

Edit `defaultSettings` in `config.ts`:
```typescript
const defaultSettings: AppSettings = {
  alerts: {
    showNotifications: false,  // Changed from true
    // ...
  }
};
```

---

## Testing Checklist

- [ ] Load settings from disk on startup
- [ ] Toggle each on/off setting
- [ ] Change each number input
- [ ] Select DLP mode (all 3)
- [ ] Add/remove allowed domain
- [ ] Click "Clear Old Alerts"
- [ ] Click "Reset to Defaults"
- [ ] Click "Export Settings"
- [ ] Settings persist after app restart
- [ ] Status messages appear/disappear
- [ ] Tab switching works
- [ ] Scrolling works in content area

---

## Performance Considerations

### Settings I/O
- Uses `electron-store` (cached, async)
- Settings persist on every change
- No performance impact for UI

### Storage
```
settings.json:        ~2-5 KB
alerts.json:         ~1-2 MB (500 alerts)
pipelock.yaml:       ~5 KB
Total:              ~2 MB (reasonable)
```

### Runtime
- Settings loaded once at startup
- Changes saved to disk immediately
- No polling or background sync needed

---

## Security Considerations

### What's Stored
- ✓ User preferences (toggles, intervals)
- ✗ Secrets (no API keys, passwords)
- ✗ Alert contents (stored separately)

### Access Control
- Only Electron main process can read/write settings
- Renderer process accesses via IPC (restricted)
- No direct filesystem access from renderer

### Data Privacy
- Settings stored locally only
- No cloud sync (unless implemented)
- Export JSON is plain text (user responsibility)

---

## Future Enhancements

```
Version 0.2 (Planned):
☐ Dark mode implementation
☐ Settings profiles (dropdown to load presets)
☐ Import/export via file dialog
☐ Per-tool granular DLP rules
☐ Scheduled monitoring (e.g., 9-5 disabled)

Version 0.3 (Nice to Have):
☐ Settings sync via Dropbox/iCloud
☐ Cloud-based defaults
☐ A/B testing toggles
☐ Settings history/rollback
☐ Team settings management
```

---

## Documentation Map

```
📖 SETTINGS_REFERENCE.md
   └─ For users: Quick lookup, defaults, profiles
     
📖 SETTINGS_GUIDE.md
   └─ For users: Detailed explanation, use cases
   
📖 SETTINGS_UI_LAYOUT.md
   └─ For designers: Visual mockups, components
   
📖 SETTINGS_INDEX.md (this file)
   └─ For developers: Architecture, integration
```

---

## IPC Methods Reference

### Get Settings
```typescript
const settings = await window.electronAPI.getSettings();
// Returns: AppSettings object
```

### Save Individual Setting
```typescript
await window.electronAPI.saveSetting('alerts.showNotifications', false);
// Persists to settings.json
```

### DLP Mode
```typescript
await window.electronAPI.setDlpMode('strict');
// 'strict' | 'balanced' | 'audit'
```

### Allowed Domains
```typescript
await window.electronAPI.addAllowedDomain('api.example.com');
await window.electronAPI.removeAllowedDomain('api.example.com');
```

### Alert Management
```typescript
await window.electronAPI.clearAlerts();        // Clear old (retention)
await window.electronAPI.clearAllAlerts();     // Clear all
```

### Bulk Operations
```typescript
await window.electronAPI.resetSettings();      // Back to defaults
await window.electronAPI.exportSettings(json); // Save to file
```

### Utilities
```typescript
await window.electronAPI.openUrl(url);         // Open external link
```

---

## Summary

**You have:**
- ✓ Full settings system with 47+ options
- ✓ Type-safe configuration (TypeScript)
- ✓ Persistent storage (electron-store)
- ✓ Beautiful UI (7 tabs, 200+ lines CSS)
- ✓ Complete documentation (8000+ words)
- ✓ Ready-to-use profiles (paranoid, production, dev)
- ✓ IPC bridge for secure renderer communication
- ✓ Integration points identified

**You can:**
- ✓ Extend with more settings easily
- ✓ Add new tabs and options
- ✓ Customize defaults
- ✓ Implement additional integrations
- ✓ Add advanced features (cloud sync, profiles, etc)

---

## Questions?

- **"How do I...?"** → Check SETTINGS_GUIDE.md
- **"What's the default for...?"** → Check SETTINGS_REFERENCE.md
- **"How does it look?"** → Check SETTINGS_UI_LAYOUT.md
- **"How do I add to it?"** → See "How to Implement" above
- **"Where's it stored?"** → `~/.config/SentinelTray/settings.json`
