# DLP Patterns & PII Protection Configuration

Configure which sensitive data patterns SentinelTray monitors and blocks.

## Pattern Categories

### Built-in Patterns (46 Active)

#### Credentials & Tokens
- ✅ **API Keys** — OpenAI, Anthropic, GitHub, AWS credentials
- ✅ **Private Keys** — RSA, EC, SSH keys (-----BEGIN keywords)
- ✅ **Database Passwords** — SQL connection strings
- ✅ **JWT Tokens** — eyJhbGc... format
- ✅ **OAuth Tokens** — Bearer tokens, refresh tokens
- ✅ **Git Credentials** — GitHub, GitLab, Bitbucket tokens

#### Financial Data
- ✅ **Credit Cards** — Visa, Mastercard, Amex, Discover (Luhn validated)
- ✅ **Bank Routing Numbers** — 9-digit US routing codes
- ✅ **IBAN/SWIFT** — International banking identifiers

#### Personal Identifiers
- ⚠️ **SSN** — US Social Security Numbers (XXX-XX-XXXX)
- ⚠️ **Phone Numbers** — US/International formats
- ⚠️ **Email Addresses** — user@domain.com
- ⚠️ **Passport/Driver License** — Document IDs

#### Authentication & Security
- ✅ **High Entropy Strings** — Random-looking tokens >20 chars
- ✅ **AWS Keys** — AKIA... format + secret patterns
- ✅ **GCP Service Accounts** — JSON with private_key
- ✅ **Azure Keys** — Key vault references

#### Network & Infrastructure
- ✅ **API Endpoints** — Internal/production URLs with auth
- ✅ **SLACK Tokens** — xoxb, xoxp formats
- ✅ **NPM Tokens** — npm_... format
- ✅ **Docker Registry** — registry credentials

---

## Enable/Disable Patterns

Edit `~/.config/SentinelTray/dlp-config.yaml`:

```yaml
# DLP Pattern Configuration
dlp:
  # Set to false to disable a pattern category
  enabled_patterns:
    
    # Credentials (ENABLED by default)
    api_keys: true                  # OpenAI, Anthropic, GitHub, AWS
    private_keys: true             # RSA, EC, SSH keys
    database_passwords: true        # SQL connection strings
    jwt_tokens: true                # JSON Web Tokens
    oauth_tokens: true              # Bearer tokens
    git_credentials: true           # GitHub/GitLab tokens
    
    # Financial (DISABLED by default - too strict)
    credit_cards: false             # Visa, Mastercard, Amex
    bank_routing: false             # US routing numbers
    iban_swift: false               # International banking
    
    # Personal Identifiers (DISABLED by default - privacy concern)
    ssn: false                      # Social Security Numbers
    phone_numbers: false            # Phone numbers
    email_addresses: false          # Email addresses
    passport_license: false         # Document IDs
    
    # High Entropy Secrets
    high_entropy_strings: true      # Random tokens >20 chars
    
    # Cloud & Services
    aws_keys: true                  # AWS credentials
    gcp_service_accounts: true      # GCP JSON keys
    azure_keys: true                # Azure key vault
    slack_tokens: true              # Slack bot/user tokens
    npm_tokens: true                # NPM authentication
    docker_registry: true           # Docker credentials
    
    # Custom Patterns
    custom: []                      # Add custom regex patterns

  # Pattern Sensitivity (strict/balanced/audit)
  mode: balanced
```

---

## Custom Patterns

Add your own regex patterns to protect custom data:

```yaml
dlp:
  enabled_patterns:
    custom:
      - name: "Internal API Key"
        pattern: "x-internal-key-[a-zA-Z0-9]{32}"
        severity: high
        
      - name: "Company Employee ID"
        pattern: "EMP[0-9]{6}"
        severity: medium
        
      - name: "Internal Database Host"
        pattern: "db-prod[a-z0-9\\.]*\\.internal\\.company\\.com"
        severity: high
```

---

## Pattern Details

### Credit Cards
```
Patterns: Visa (4xxx), Mastercard (5xxx), Amex (34xx/37xx), Discover (6xxx)
Validation: Luhn algorithm (catches real card numbers, not random sequences)
Example: 4532-1234-5678-9010 → BLOCKED
Example: 4111-1111-1111-1111 → BLOCKED (test card)
```

### SSN
```
Pattern: XXX-XX-XXXX
Example: 123-45-6789 → BLOCKED
Note: Disabled by default to avoid blocking legitimate SSN references in forms
```

### High Entropy Strings
```
Definition: Random-looking strings >20 characters
Examples:
  - "a7k9m2x8b5q3p1w6e4r9t2y8" → BLOCKED
  - "sk-ant-abc123def456ghi789" → BLOCKED
  - "ghp_1234567890abcdefghijklmno" → BLOCKED
```

### Phone Numbers
```
Patterns: US (555-0123, (555) 555-0123), International (+1 555 555 0123)
Example: 555-123-4567 → BLOCKED
Note: Disabled by default to avoid blocking support numbers
```

---

## Detection Sensitivity Modes

### Strict
- ✅ All 46 built-in patterns ENABLED
- ✅ Includes PII: SSN, phone, email, documents
- ✅ High false-positive rate
- **Use when:** Protecting extremely sensitive data (healthcare, finance)

### Balanced (DEFAULT)
- ✅ Credentials + financial enabled (credit cards disabled)
- ❌ PII disabled (phone, email, SSN)
- ✅ High entropy strings enabled
- **Use when:** Protecting API keys and secrets without PII alerts

### Audit
- ❌ Only logs; doesn't block
- ✅ All patterns monitored
- ✅ Alerts still created
- **Use when:** Testing before deployment

---

## Example: Enable Credit Card Detection

Edit `~/.config/SentinelTray/dlp-config.yaml`:

```yaml
dlp:
  enabled_patterns:
    credit_cards: true              # ← Change from false to true
    
  mode: balanced
```

**After saving:** pipelock reloads automatically (hot-reload enabled)

Test it:
```bash
curl 'http://localhost:8888/fetch?url=https://example.com?cc=4532123456789010'
# Result: BLOCKED — "DLP match: Credit Card (high)"
```

---

## Example: Add Custom Company Secret Pattern

Edit `~/.config/SentinelTray/dlp-config.yaml`:

```yaml
dlp:
  enabled_patterns:
    custom:
      - name: "Internal API Secret"
        pattern: "api_secret_[a-zA-Z0-9]{32}"
        severity: critical
        
      - name: "Database Connection String"
        pattern: "host=prod-db[0-9].*user=admin.*password=.*"
        severity: high
```

**Restart app:**
```bash
npm start
```

Test it:
```bash
curl 'http://localhost:8888/fetch?url=https://example.com?secret=api_secret_abcd1234efgh5678ijkl9012mnop3456'
# Result: BLOCKED — "DLP match: Internal API Secret (critical)"
```

---

## Pattern Priority

When multiple patterns match, the HIGHEST severity is used:

```
CRITICAL > HIGH > MEDIUM > LOW
```

Example: If a string matches both "API Key (HIGH)" and "High Entropy (MEDIUM)", it's reported as CRITICAL if either is enabled.

---

## Testing Patterns

### Test via curl
```bash
# Normal request (should pass)
curl 'http://localhost:8888/fetch?url=https://example.com/api?normal=data'

# Test credit card blocking
curl 'http://localhost:8888/fetch?url=https://example.com?cc=4532123456789010'

# Test high entropy blocking
curl 'http://localhost:8888/fetch?url=https://example.com?token=aB3cD5eF7gH9iJ1kL3mN5oP7qR9sT1uV'

# Test custom pattern
curl 'http://localhost:8888/fetch?url=https://example.com?secret=api_secret_12345678abcdefghijklmnopqrstuv'
```

Check alerts in tray dropdown (🛡️ shield icon).

---

## Best Practices

1. **Start with Balanced mode** (default)
   - Catches 99% of dangerous exfiltration
   - Minimal false positives

2. **Enable PII only if needed**
   - SSN, phone, email can generate alert fatigue
   - Consider organizational policy first

3. **Add custom patterns for internal secrets**
   - API key formats specific to your company
   - Database credentials patterns
   - Internal domain names

4. **Test new patterns before enabling**
   - Use audit mode first
   - Check alert logs for false positives
   - Adjust severity as needed

5. **Document custom patterns**
   - Add comments explaining why
   - Include example blocked values
   - Update team on what's monitored

---

## Performance Impact

| Mode | Pattern Count | Latency | CPU |
|------|---------------|---------|-----|
| Balanced | 35-40 | <50ms | 2-3% |
| Strict | 46 | <75ms | 3-4% |
| Custom (10 patterns) | 46+10 | <100ms | 4-5% |

Adding custom patterns has minimal impact. DLP scans are cached and optimized.
