export enum AlertType {
  DLP_BLOCKED = 'DLP_BLOCKED',
  SSH_KEY_ACCESS = 'SSH_KEY_ACCESS',
  CONTACTS_ACCESS = 'CONTACTS_ACCESS',
  FILE_DELETED = 'FILE_DELETED',
  API_TOKEN_ACCESS = 'API_TOKEN_ACCESS',
  LLM_CALL = 'LLM_CALL',
  DOCUMENT_ACCESS = 'DOCUMENT_ACCESS',
  URL_BLOCKED = 'URL_BLOCKED',
  PROMPT_INJECTION = 'PROMPT_INJECTION',
  TOOL_POISONING = 'TOOL_POISONING'
}

export enum AlertSeverity {
  INFO = 'info',
  MEDIUM = 'medium',
  HIGH = 'high',
  CRITICAL = 'critical'
}

export interface Alert {
  id: string;
  type: AlertType;
  severity: AlertSeverity;
  timestamp: number;
  message: string;
  details: {
    path?: string;
    domain?: string;
    url?: string;
    pattern?: string;
    processName?: string;
    processId?: number;
  };
  read: boolean;
}

export interface PipelockEvent {
  timestamp: number;
  type: 'dlp_match' | 'url_blocked' | 'prompt_injection' | 'tool_poisoning';
  url?: string;
  domain?: string;
  rule_id?: string;
  pattern?: string;
  severity: 'info' | 'medium' | 'high' | 'critical';
  description: string;
}

export interface FileWatcherEvent {
  type: 'ssh_key_access' | 'api_token_access' | 'contacts_access' | 'document_access' | 'file_deleted';
  path: string;
  timestamp: number;
  processName?: string;
}

export interface ProcessEvent {
  type: 'ai_tool_started' | 'ai_tool_stopped';
  processName: string;
  pid: number;
  timestamp: number;
}

export interface AppConfig {
  pipeLockPort: number;
  webhookPort: number;
  killSwitchPort: number;
  dataDir: string;
}
