# 🎨 Settings Window UI Layout

## Full Screen Layout

```
┌─────────────────────────────────────────────────────────────────┐
│  ⚙️  SentinelTray Settings                                      │
│  Loading settings...                                             │
├─────────────┬───────────────────────────────────────────────────┤
│             │                                                     │
│  🛡️ ACTIVE │  🛡️ MONITORING                                     │
│             │                                                     │
│  🔔 Alerts  │  ┌──────────────────────────────────────────────┐  │
│             │  │  🎯 Monitoring Features                      │  │
│  🔐 DLP     │  │                                              │  │
│             │  │  ☑ Monitor Network Traffic              [✓] │  │
│  🌐 Network │  │    Scan outbound requests for secrets       │  │
│             │  │                                              │  │
│  ⚡ Perf.   │  │  ☑ Monitor File Access                 [✓] │  │
│             │  │    Alert when sensitive files accessed      │  │
│  🎨 UI      │  │                                              │  │
│             │  │  ☑ Monitor File Deletion               [✓] │  │
│  ℹ️ About    │  │    Alert when files are deleted            │  │
│             │  │                                              │  │
│             │  │  ☑ Track Running Tools                 [✓] │  │
│             │  │    Monitor which AI tools are running       │  │
│             │  └──────────────────────────────────────────────┘  │
│             │                                                     │
│             │  ┌──────────────────────────────────────────────┐  │
│             │  │  📁 File Paths to Monitor                   │  │
│             │  │                                              │  │
│             │  │  ☑ SSH Keys (~/.ssh/)              [✓]     │  │
│             │  │    Alert if private keys are accessed       │  │
│             │  │                                              │  │
│             │  │  ☑ API Tokens (~/.env, ~/.config)   [✓]    │  │
│             │  │    Alert on .env and config access          │  │
│             │  │                                              │  │
│             │  │  ☑ Documents                          [✓]    │  │
│             │  │    Monitor Documents, Downloads, Desktop    │  │
│             │  │                                              │  │
│             │  │  ☑ Contacts (AddressBook)           [✓]    │  │
│             │  │    Alert if Address Book is accessed        │  │
│             │  └──────────────────────────────────────────────┘  │
│             │                                                     │
│             │  ┌──────────────────────────────────────────────┐  │
│             │  │  🤖 AI Tools to Monitor                     │  │
│             │  │                                              │  │
│             │  │  ☑ Claude Code                        [✓]   │  │
│             │  │  ☑ Cursor                             [✓]   │  │
│             │  │  ☑ GitHub Copilot                     [✓]   │  │
│             │  │  ☑ Windsurf                           [✓]   │  │
│             │  │  ☑ Codeium                            [✓]   │  │
│             │  │  ☑ Continue                           [✓]   │  │
│             │  └──────────────────────────────────────────────┘  │
│             │                                                     │
└─────────────┴───────────────────────────────────────────────────┘
```

## Tab Contents

### 🛡️ Monitoring Tab
```
Left Sidebar:
[🛡️ ACTIVE] ← Currently viewing
[ 🔔 Alerts]
[ 🔐 DLP   ]
[ 🌐 Network]
[⚡ Perf.  ]
[ 🎨 UI    ]
[ℹ️ About  ]

Main Content (Scrollable):
┌─────────────────────────────────────────┐
│ 🎯 Monitoring Features                  │
│                                         │
│ Monitor Network Traffic      [✓]        │
│ Scan outbound requests...               │
│                                         │
│ Monitor File Access          [✓]        │
│ Alert when files accessed...            │
│ ... (more toggles)                      │
└─────────────────────────────────────────┘

┌─────────────────────────────────────────┐
│ 📁 File Paths to Monitor                │
│                                         │
│ SSH Keys (~/.ssh/)           [✓]        │
│ API Tokens (~/.env)          [✓]        │
│ Documents                    [✓]        │
│ Contacts (AddressBook)       [✓]        │
└─────────────────────────────────────────┘

┌─────────────────────────────────────────┐
│ 🤖 AI Tools to Monitor                  │
│                                         │
│ Claude Code                  [✓]        │
│ Cursor                       [✓]        │
│ GitHub Copilot               [✓]        │
│ Windsurf                     [✓]        │
│ Codeium                      [✓]        │
│ Continue                     [✓]        │
└─────────────────────────────────────────┘
```

### 🔔 Alerts Tab
```
Main Content:
┌─────────────────────────────────────────┐
│ 🔔 Alert Notifications                  │
│                                         │
│ Show Notifications           [✓]        │
│ Send macOS notifications                │
│                                         │
│ Sound Enabled                [✓]        │
│ Play sound on alert                     │
│                                         │
│ Auto-open Popup              [✓]        │
│ Open window on critical                 │
│                                         │
│ Critical Alerts Only         [ ]        │
│ Only show high/critical                 │
└─────────────────────────────────────────┘

┌─────────────────────────────────────────┐
│ 📊 Alert History                        │
│                                         │
│ Retention Period: [30] days             │
│                                         │
│ [Clear Old Alerts] [Clear All]          │
│                                         │
│ ℹ️ Status message (if action taken)     │
└─────────────────────────────────────────┘
```

### 🔐 DLP Tab
```
Main Content:
┌─────────────────────────────────────────┐
│ 🔐 DLP Detection Mode                   │
│                                         │
│ [Strict] [Balanced✓] [Audit ]           │
│                                         │
│ Strict:  Maximum sensitivity            │
│ Balanced: Default, most users           │
│ Audit:   Log-only, no blocking          │
└─────────────────────────────────────────┘

┌─────────────────────────────────────────┐
│ ⚙️ DLP Rules                            │
│                                         │
│ Block Secret Requests        [✓]        │
│ Block requests w/ secrets               │
│                                         │
│ Log Only Mode                [ ]        │
│ Log without blocking                    │
│                                         │
│ ✓ Using 47 built-in DLP patterns        │
└─────────────────────────────────────────┘
```

### 🌐 Network Tab
```
Main Content:
┌─────────────────────────────────────────┐
│ 🌐 Network Configuration                │
│                                         │
│ Proxy Port:    [8888]                   │
│ Webhook Port:  [7890]                   │
│ Kill Switch:   [9090]                   │
│                                         │
│ Block All by Default         [ ]        │
│ Start with traffic blocked              │
└─────────────────────────────────────────┘

┌─────────────────────────────────────────┐
│ ✅ Allowed Domains (Bypass DLP)         │
│                                         │
│ ┌─────────────────────────────────────┐ │
│ │ [api.anthropic.com  ✕]              │ │
│ │ [api.openai.com  ✕]                 │ │
│ │ [api.github.com  ✕]                 │ │
│ │ [platform.openai.com  ✕]            │ │
│ │ [api.claude.ai  ✕]                  │ │
│ │ [claude.ai  ✕]                      │ │
│ └─────────────────────────────────────┘ │
│                                         │
│ [api.example.com          ] [Add]       │
│                                         │
│ ✓ Domain added                          │
└─────────────────────────────────────────┘
```

### ⚡ Performance Tab
```
Main Content:
┌─────────────────────────────────────────┐
│ ⚡ Performance Tuning                    │
│                                         │
│ File Watcher Enabled         [✓]        │
│ Monitor file system events              │
│                                         │
│ Process Check Interval:   [5000] ms     │
│ How often to check tools                │
│                                         │
│ Alert Dedup Window:      [30000] ms     │
│ Prevent duplicate alerts                │
│                                         │
│ Max Stored Alerts:         [500]        │
│ Keep this many in history               │
└─────────────────────────────────────────┘
```

### 🎨 UI Tab
```
Main Content:
┌─────────────────────────────────────────┐
│ 🎨 User Interface                       │
│                                         │
│ Dark Mode                   [ ] (soon)  │
│ Use dark theme                          │
│                                         │
│ Auto-launch on Startup      [✓]        │
│ Start when Mac boots                    │
│                                         │
│ Minimize to Tray            [✓]        │
│ Close = minimize                        │
│                                         │
│ Settings Always on Top      [ ]        │
│ Keep window on top                      │
└─────────────────────────────────────────┘
```

### ℹ️ About Tab
```
Main Content:
┌─────────────────────────────────────────┐
│ ℹ️ About SentinelTray                   │
│                                         │
│ Version:  0.1.0                         │
│ Electron: 28.0.0                        │
│ pipelock: Latest (auto-downloaded)      │
│                                         │
│ Key Features:                           │
│ • 47 DLP patterns                       │
│ • File system monitoring                │
│ • AI tool detection                     │
│ • macOS notifications                   │
│ • Emergency kill switch                 │
│                                         │
│ Resources:                              │
│ pipelock GitHub • Claude Code           │
│                                         │
│ Built with ❤️ for AI safety             │
│                                         │
│ [Reset to Defaults] [Export Settings]   │
└─────────────────────────────────────────┘
```

---

## Interactive Elements

### Toggle Button States
```
Inactive:                 Active:
┌──────────┐             ┌──────────┐
│ ░░░      │             │      ▓▓▓ │
│ ░░░      │ ← grey      │ blue ▓▓ │
│          │             │         │
└──────────┘             └──────────┘

Hover effect: Opacity change
Click: Toggle state
```

### Mode Selector (DLP Tab)
```
Not Selected:           Selected:
┌────────┐  ┌────────┐  ┌────────┐
│ Strict │  │Balance │  │ Audit  │
└────────┘  └────────┘  └────────┘
                  ▲
            [Balanced] (dark blue background)
```

### Tags/Pills (Allowed Domains)
```
┌─────────────────────────────┐
│ [api.anthropic.com  ✕]      │  ← Click ✕ to remove
│ [api.openai.com  ✕]         │
│ [api.github.com  ✕]         │
└─────────────────────────────┘
```

### Input Fields
```
Number Input:           Text Input:
┌────────┐             ┌────────────────────┐
│  5000  │             │ api.example.com    │
└────────┘             └────────────────────┘
```

### Buttons
```
Primary:                Secondary:              Danger:
┌──────────┐           ┌──────────┐           ┌──────────┐
│   Add    │ (blue)    │   Save   │ (grey)    │  Delete  │ (red)
└──────────┘           └──────────┘           └──────────┘
```

### Status Messages
```
Success:                          Error:                         Info:
┌─────────────────────────────┐  ┌──────────────────────────┐  ┌────────────────┐
│ ✓ Domain added              │  │ ✗ Invalid port number    │  │ ℹ Using 47      │
│ (green bg, green text)      │  │ (red bg, red text)       │  │ patterns (blue) │
└─────────────────────────────┘  └──────────────────────────┘  └────────────────┘
```

---

## Responsive Behavior

### Sidebar (180px)
- Sticky (doesn't scroll)
- Highlights active tab
- Collapse-able on narrow screens (future)

### Content Area
- Full height minus header
- Scrolls independently
- Settings grouped in cards

### Header
- Gradient background
- Status text below title
- Sticky (follows scroll)

---

## Color Scheme

```
Background:     #f5f5f5 (light grey)
Sidebar:        #fff (white)
Cards:          #fff (white) with shadow

Text Primary:   #333 (dark)
Text Secondary: #666 (medium)
Text Tertiary:  #999 (light)

Accent (Active):  #667eea (blue)
Hover:            #f0f0f0 (light grey)
Success:          #28a745 (green)
Error:            #dc3545 (red)
Warning:          #ffc107 (orange)

Toggle (Off):   #ddd (grey)
Toggle (On):    #667eea (blue)
```

---

## Keyboard Navigation

| Key | Action |
|-----|--------|
| Tab | Switch between elements |
| Space | Toggle button/checkbox |
| Enter | Confirm action/add item |
| Escape | Close dialog (future) |
| Cmd+S | Save settings (future) |

---

## Touch-Friendly Sizes

- Toggle buttons: 44x24px (easy to tap)
- Input fields: Min 40px tall
- Text: Min 12px (readable)
- Gaps: Min 8px (spacing)

---

## Animation Effects

```
Transitions:   200ms ease
Hover:         Background color change
Click:         State change + visual feedback
Status:        Fade in, auto-hide after 3s
```

---

## Future Enhancements

```
Planned:
☐ Dark mode
☐ Collapsible sidebar
☐ Search/filter settings
☐ Import/export JSON UI
☐ Per-tool custom DLP rules
☐ Settings sync with cloud
☐ Keyboard shortcuts indicator
☐ Setting descriptions (tooltips)
☐ Undo/redo for bulk changes
☐ Settings profiles dropdown
```
