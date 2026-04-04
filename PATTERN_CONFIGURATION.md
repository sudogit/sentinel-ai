# Pattern Configuration Guide

Configure SentinelTray to detect and block specific types of sensitive data.

## Quick Start

Edit `~/.config/SentinelTray/dlp-config.yaml`:

```yaml
dlp:
  mode: balanced          # strict / balanced / audit
  enabled_patterns:
    ssn: true            # Enable SSN detection
    credit_cards: true   # Enable credit card detection
    phone_numbers: true  # Enable phone number detection
```

**Restart app** → Changes take effect immediately.

---

## Configuration Options

### Mode: Global Sensitivity

```yaml
dlp:
  mode: balanced    # Options: strict | balanced | audit
```

| Mode | Behavior | Use Case |
|------|----------|----------|
| **strict** | Blocks all 46+ patterns | Healthcare, finance, PCI compliance |
| **balanced** | Blocks credentials + high entropy | Default - best for most users |
| **audit** | Logs only, doesn't block | Testing before full deployment |

### Pattern Categories

Enable/disable entire categories:

```yaml
dlp:
  enabled_patterns:
    # Credentials (ENABLED)
    api_keys: true
    private_keys: true
    database_passwords: true
    jwt_tokens: true
    oauth_tokens: true
    git_credentials: true
    
    # Financial (DISABLED by default)
    credit_cards: false
    bank_routing: false
    iban_swift: false
    
    # Personal (DISABLED by default)
    ssn: false
    phone_numbers: false
    email_addresses: false
    passport_license: false
    
    # Services
    high_entropy_strings: true
    aws_keys: true
    gcp_service_accounts: true
    azure_keys: true
    slack_tokens: true
    npm_tokens: true
    docker_registry: true
```

---

## Use Cases

### 1. Healthcare Organization (HIPAA Compliance)

```yaml
dlp:
  mode: strict              # Enable everything
  enabled_patterns:
    ssn: true              # Patient SSN
    credit_cards: true     # Payment info
    phone_numbers: true    # Patient contact
    email_addresses: true  # Patient email
    # All other patterns enabled
```

**Test it:**
```bash
curl 'http://localhost:8888/fetch?url=https://example.com?ssn=123-45-6789'
# Result: BLOCKED — "DLP match: SSN (high)"
```

### 2. SaaS Company (API Protection)

```yaml
dlp:
  mode: balanced           # Default is good
  enabled_patterns:
    api_keys: true
    private_keys: true
    high_entropy_strings: true
    slack_tokens: true
    npm_tokens: true
    # Disable noisy patterns
    credit_cards: false
    email_addresses: false
```

This blocks credential exfiltration without alert fatigue.

### 3. Financial Institution (PCI Compliance)

```yaml
dlp:
  mode: strict
  enabled_patterns:
    credit_cards: true     # MUST detect cards
    bank_routing: true
    iban_swift: true
    ssn: true
    # All patterns enabled
```

### 4. Testing New Rules (Audit Mode)

```yaml
dlp:
  mode: audit              # Log but don't block
  enabled_patterns:
    ssn: true
    credit_cards: true
    # Add new patterns to test
```

Check tray alerts for blocked requests (non-blocking). After confirming no false positives, switch to `balanced` or `strict`.

---

## Custom Patterns

Add company-specific patterns to detect internal secrets.

### Example: Protect Internal API Keys

```yaml
dlp:
  custom_patterns:
    - name: "Internal API Key"
      pattern: "x-internal-key-[a-zA-Z0-9]{32}"
      severity: "critical"
      description: "Our internal service API key format"
```

**Test it:**
```bash
curl 'http://localhost:8888/fetch?url=https://example.com?key=x-internal-key-abcd1234efgh5678ijkl9012mnop3456'
# Result: BLOCKED — "DLP match: Internal API Key (critical)"
```

### Example: Protect Employee IDs

```yaml
dlp:
  custom_patterns:
    - name: "Employee ID"
      pattern: "EMP[0-9]{6}"
      severity: "high"
      description: "Company employee ID format"
      
    - name: "Manager ID"
      pattern: "MGR[0-9]{5}"
      severity: "medium"
      description: "Manager badge ID"
```

### Example: Protect Database Credentials

```yaml
dlp:
  custom_patterns:
    - name: "Production DB"
      pattern: "prod-db[0-9]+.internal.company.com"
      severity: "critical"
      description: "Production database hostname"
      
    - name: "MySQL Root"
      pattern: "mysql://root:[a-zA-Z0-9]{16}@"
      severity: "critical"
      description: "MySQL connection string with root password"
```

---

## Best Practices

### 1. Start Conservative
```yaml
dlp:
  mode: balanced           # Default
  enabled_patterns:        # Only what you need
    api_keys: true
    private_keys: true
```

Add more patterns incrementally as needed.

### 2. Test Before Deployment
```yaml
dlp:
  mode: audit              # Step 1: Test new patterns
  enabled_patterns:
    ssn: true              # New pattern
```

Check alerts for 24 hours. If false positives are high, adjust.

Then enable blocking:
```yaml
dlp:
  mode: balanced           # Step 2: Enable blocking
```

### 3. Document Why Each Pattern is Enabled
```yaml
dlp:
  custom_patterns:
    - name: "API Secret"
      pattern: "api_secret_[a-zA-Z0-9]{32}"
      severity: "critical"
      description: "Our API secret format - never should leave company"
```

Share with team so everyone understands what's protected.

### 4. Monitor False Positives
Keep an eye on tray alerts. If legitimate values are blocked:
- Adjust regex pattern (make it more specific)
- Reduce sensitivity (move to `audit` mode)
- Or add whitelist entry

---

## Pattern Syntax (Regex)

All custom patterns use standard regex syntax:

```yaml
# Simple patterns
pattern: "sk-proj-[a-zA-Z0-9]{20}"        # OpenAI-style key

# Complex patterns
pattern: "password=(['\"])?[a-zA-Z0-9]{8,}\\1?"  # password= with quotes

# Special characters (escape backslash)
pattern: "-----BEGIN RSA PRIVATE KEY-----"  # SSH keys

# Optional sections
pattern: "(api_key|api-key)=([a-zA-Z0-9]{32})"   # Both formats

# Negation (don't match)
pattern: "(?!test-)[a-zA-Z0-9]{32}"       # 32 chars, not starting with "test-"
```

### Common Pattern Examples

```yaml
# Social Security Number
pattern: "[0-9]{3}-[0-9]{2}-[0-9]{4}"

# Credit Card (4 groups of 4 digits)
pattern: "[0-9]{4}[\\s-]?[0-9]{4}[\\s-]?[0-9]{4}[\\s-]?[0-9]{4}"

# Phone Number
pattern: "\\+?1?[\\s.-]?\\(?[0-9]{3}\\)?[\\s.-]?[0-9]{3}[\\s.-]?[0-9]{4}"

# Email Address
pattern: "[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+"

# High Entropy (20+ alphanumeric chars)
pattern: "[a-zA-Z0-9]{20,}"

# AWS Key
pattern: "AKIA[0-9A-Z]{16}"

# Private Key
pattern: "-----BEGIN (RSA|EC|PGP) PRIVATE KEY-----"
```

---

## Troubleshooting

### False Positives (Too Many Alerts)

**Problem:** Too many legitimate values being blocked

**Solution:**
1. Switch to `audit` mode to see what would be blocked
2. Check if pattern is too broad
3. Make pattern more specific (add prefixes, suffixes, etc.)

Example:
```yaml
# TOO BROAD
pattern: "[a-zA-Z0-9]{32}"    # Blocks any 32-char string

# BETTER - More specific
pattern: "sk-ant-[a-zA-Z0-9]{20}"   # Specific to Anthropic format
```

### False Negatives (Not Detecting Secrets)

**Problem:** Your secrets aren't being blocked

**Solution:**
1. Check pattern is enabled
2. Verify regex pattern is correct
3. Test with curl first

```bash
# Test pattern manually
curl 'http://localhost:8888/fetch?url=https://example.com?secret=YOUR_SECRET_HERE'
```

### Regex Not Working

**Problem:** Custom pattern not matching

**Solution:** Use an online regex tester
- https://regex101.com (Python/PCRE syntax)
- https://regexr.com (JavaScript syntax - closest to Node.js)

Test your pattern before adding to config.

---

## Performance Impact

Adding custom patterns has minimal performance cost:

| Patterns | Latency | Impact |
|----------|---------|--------|
| 35 (default balanced) | <50ms | ~2% CPU |
| 46 (all built-in) | <75ms | ~3% CPU |
| 46 + 5 custom | <100ms | ~4% CPU |
| 46 + 20 custom | <200ms | ~5% CPU |

---

## Config File Location

The config file is stored at:
```
~/.config/SentinelTray/dlp-config.yaml
```

On macOS, this is typically:
```
/Users/YOUR_USERNAME/.config/SentinelTray/dlp-config.yaml
```

View it:
```bash
cat ~/.config/SentinelTray/dlp-config.yaml
```

Edit directly:
```bash
nano ~/.config/SentinelTray/dlp-config.yaml
# Or use your favorite editor
```

---

## Auto-Reload

Changes to `dlp-config.yaml` are automatically applied. **No restart needed.**

The pipelock proxy reloads configuration via SIGHUP (hot-reload enabled).

Check logs to verify reload:
```
📋 DLP Engine: 37 patterns enabled (mode: balanced)
🔧 Custom patterns: 2
```

---

## Reset to Defaults

To reset to default configuration:

```bash
rm ~/.config/SentinelTray/dlp-config.yaml
# Then restart app
npm start
```

The app will recreate the default config file.

---

## Compliance Profiles

### PCI DSS (Payment Card Industry)
```yaml
dlp:
  mode: strict
  enabled_patterns:
    credit_cards: true
    ssn: true
    aws_keys: true
    database_passwords: true
```

### HIPAA (Healthcare)
```yaml
dlp:
  mode: strict
  enabled_patterns:
    ssn: true
    phone_numbers: true
    email_addresses: true
    credit_cards: true
```

### GDPR (Personal Data)
```yaml
dlp:
  mode: strict
  enabled_patterns:
    email_addresses: true
    phone_numbers: true
    passport_license: true
    ssn: true
```

### SOC 2 (Service Organization)
```yaml
dlp:
  mode: balanced
  enabled_patterns:
    api_keys: true
    private_keys: true
    database_passwords: true
    aws_keys: true
    high_entropy_strings: true
```

---

## Questions?

See [DLP_PATTERNS.md](DLP_PATTERNS.md) for detailed pattern reference.
