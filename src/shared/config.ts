// Configuration options for SentinelTray
export interface AppSettings {
  // Monitoring toggles
  monitoring: {
    networkTraffic: boolean;      // Monitor AI tool network calls
    fileAccess: boolean;           // Monitor file access
    fileDeletetion: boolean;       // Monitor file deletions
    processTracking: boolean;      // Track running AI tools
  };

  // File paths to monitor
  watchPaths: {
    sshKeys: boolean;              // ~/.ssh/*
    apiTokens: boolean;            // ~/.env, ~/.config
    documents: boolean;            // ~/Documents, ~/Downloads, ~/Desktop
    contacts: boolean;             // ~/Library/Application Support/AddressBook
    custom: string[];              // Custom paths
  };

  // AI tools to monitor
  aiTools: {
    claude: boolean;
    cursor: boolean;
    copilot: boolean;
    windsurf: boolean;
    codeium: boolean;
    continue: boolean;
    custom: string[];              // Custom tool names
  };

  // Alert settings
  alerts: {
    showNotifications: boolean;    // Native macOS notifications
    soundEnabled: boolean;         // Play sound on alert
    autoOpenPopup: boolean;        // Auto-open popup on critical alerts
    criticalOnly: boolean;         // Only show critical/high severity
    retentionDays: number;         // Keep alerts for N days
  };

  // DLP settings
  dlp: {
    mode: 'strict' | 'balanced' | 'audit';  // Detection sensitivity
    blockSecrets: boolean;         // Block requests with secrets
    logOnly: boolean;              // Log without blocking
    customPatterns: string[];      // Custom regex patterns
  };

  // Network settings
  network: {
    proxyPort: number;             // pipelock proxy port (default 8888)
    webhookPort: number;           // Webhook receiver port (default 7890)
    killSwitchPort: number;        // Kill switch API port (default 9090)
    allowedDomains: string[];      // Bypass DLP for these domains
    blockAllByDefault: boolean;    // Block all traffic by default
  };

  // Performance settings
  performance: {
    fileWatcherEnabled: boolean;
    processMonitorInterval: number; // ms (default 5000)
    alertDedupeWindow: number;     // ms (default 30000)
    maxStoredAlerts: number;       // (default 500)
  };

  // Integration settings
  integrations: {
    slackWebhook?: string;         // Slack webhook URL for alerts
    syslogServer?: string;         // Syslog server (host:port)
    enableSyslog: boolean;
  };

  // UI settings
  ui: {
    alwaysOnTop: boolean;          // Keep settings window on top
    darkMode: boolean;             // Dark theme
    autoLaunchOnStartup: boolean;  // Launch app on Mac startup
    minimizeToTray: boolean;       // Close button minimizes to tray
  };
}

// Default settings
export const defaultSettings: AppSettings = {
  monitoring: {
    networkTraffic: true,
    fileAccess: true,
    fileDeletetion: true,
    processTracking: true
  },
  watchPaths: {
    sshKeys: true,
    apiTokens: true,
    documents: true,
    contacts: true,
    custom: []
  },
  aiTools: {
    claude: true,
    cursor: true,
    copilot: true,
    windsurf: true,
    codeium: true,
    continue: true,
    custom: []
  },
  alerts: {
    showNotifications: true,
    soundEnabled: true,
    autoOpenPopup: true,
    criticalOnly: false,
    retentionDays: 30
  },
  dlp: {
    mode: 'balanced',
    blockSecrets: true,
    logOnly: false,
    customPatterns: []
  },
  network: {
    proxyPort: 8888,
    webhookPort: 7890,
    killSwitchPort: 9090,
    allowedDomains: [
      'api.anthropic.com',
      'api.openai.com',
      'api.github.com',
      'platform.openai.com',
      'api.claude.ai',
      'claude.ai'
    ],
    blockAllByDefault: false
  },
  performance: {
    fileWatcherEnabled: true,
    processMonitorInterval: 5000,
    alertDedupeWindow: 30000,
    maxStoredAlerts: 500
  },
  integrations: {
    enableSyslog: false
  },
  ui: {
    alwaysOnTop: false,
    darkMode: false,
    autoLaunchOnStartup: true,
    minimizeToTray: true
  }
};
