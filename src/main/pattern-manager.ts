import { readFileSync, writeFileSync } from 'fs';
import { join } from 'path';
import { app } from 'electron';
import YAML from 'js-yaml';

interface CustomPattern {
  name: string;
  pattern: string;
  severity: 'critical' | 'high' | 'medium' | 'low';
  description?: string;
}

interface DLPConfig {
  mode: 'strict' | 'balanced' | 'audit';
  enabled_patterns: Record<string, boolean>;
  custom_patterns: CustomPattern[];
}

export class PatternManager {
  private configPath: string;
  private config: DLPConfig = this.getDefaultConfig();

  constructor() {
    const userData = app.getPath('userData');
    this.configPath = join(userData, 'dlp-config.yaml');
    this.loadConfig();
  }

  private loadConfig(): void {
    try {
      const content = readFileSync(this.configPath, 'utf8');
      const parsed = YAML.load(content) as any;
      this.config = parsed.dlp || this.getDefaultConfig();
    } catch (err) {
      console.warn('DLP config not found, using defaults');
      this.config = this.getDefaultConfig();
    }
  }

  private getDefaultConfig(): DLPConfig {
    return {
      mode: 'balanced',
      enabled_patterns: {
        api_keys: true,
        private_keys: true,
        database_passwords: true,
        jwt_tokens: true,
        oauth_tokens: true,
        git_credentials: true,
        credit_cards: false,
        bank_routing: false,
        iban_swift: false,
        ssn: false,
        phone_numbers: false,
        email_addresses: false,
        passport_license: false,
        high_entropy_strings: true,
        aws_keys: true,
        gcp_service_accounts: true,
        azure_keys: true,
        slack_tokens: true,
        npm_tokens: true,
        docker_registry: true
      },
      custom_patterns: []
    };
  }

  getConfig(): DLPConfig {
    return this.config;
  }

  getMode(): string {
    return this.config.mode;
  }

  setMode(mode: 'strict' | 'balanced' | 'audit'): void {
    this.config.mode = mode;
    this.saveConfig();
    console.log(`DLP mode changed to: ${mode}`);
  }

  isPatternEnabled(patternName: string): boolean {
    return this.config.enabled_patterns[patternName] ?? false;
  }

  enablePattern(patternName: string): void {
    this.config.enabled_patterns[patternName] = true;
    this.saveConfig();
    console.log(`DLP pattern enabled: ${patternName}`);
  }

  disablePattern(patternName: string): void {
    this.config.enabled_patterns[patternName] = false;
    this.saveConfig();
    console.log(`DLP pattern disabled: ${patternName}`);
  }

  addCustomPattern(pattern: CustomPattern): void {
    // Validate regex
    try {
      new RegExp(pattern.pattern);
    } catch (err) {
      throw new Error(`Invalid regex pattern: ${pattern.pattern}`);
    }

    this.config.custom_patterns.push(pattern);
    this.saveConfig();
    console.log(`Custom pattern added: ${pattern.name}`);
  }

  removeCustomPattern(patternName: string): void {
    this.config.custom_patterns = this.config.custom_patterns.filter(
      (p) => p.name !== patternName
    );
    this.saveConfig();
    console.log(`Custom pattern removed: ${patternName}`);
  }

  getCustomPatterns(): CustomPattern[] {
    return this.config.custom_patterns;
  }

  getEnabledPatterns(): string[] {
    return Object.keys(this.config.enabled_patterns).filter(
      (key) => this.config.enabled_patterns[key]
    );
  }

  getSummary(): {
    mode: string;
    enabledCount: number;
    customCount: number;
    enabledPatterns: string[];
  } {
    return {
      mode: this.config.mode,
      enabledCount: this.getEnabledPatterns().length,
      customCount: this.config.custom_patterns.length,
      enabledPatterns: this.getEnabledPatterns()
    };
  }

  private saveConfig(): void {
    try {
      const content = YAML.dump({ dlp: this.config }, { lineWidth: -1 });
      writeFileSync(this.configPath, content, 'utf8');
      console.log(`DLP config saved to ${this.configPath}`);
    } catch (err) {
      console.error('Failed to save DLP config:', err);
    }
  }

  // Initialize default config if not exists
  static initializeDefaults(): void {
    const userData = app.getPath('userData');
    const configPath = join(userData, 'dlp-config.yaml');

    try {
      readFileSync(configPath, 'utf8');
      // File exists, don't overwrite
    } catch {
      // File doesn't exist, create with defaults
      const resourcePath = app.isPackaged
        ? join(process.resourcesPath, 'dlp-config.yaml')
        : join(__dirname, '..', '..', 'resources', 'dlp-config.yaml');

      try {
        const defaultContent = readFileSync(resourcePath, 'utf8');
        writeFileSync(configPath, defaultContent, 'utf8');
        console.log(`Initialized DLP config at ${configPath}`);
      } catch (err) {
        console.warn('Could not initialize DLP config from template');
      }
    }
  }
}
