# Testing SentinelTray

## Manual Testing Scenarios

### Scenario 1: File Deletion Alert
```bash
# Create and delete a test file
touch ~/test-file.txt
rm ~/test-file.txt

# Expected: FILE_DELETED alert in tray (high severity)
```

### Scenario 2: SSH Key Access
```bash
# Access SSH key while an AI tool is running
# In one terminal:
npm run dev

# In another:
cat ~/.ssh/id_rsa

# Expected: SSH_KEY_ACCESS alert (high severity)
# Only triggers if AI tool is currently running
```

### Scenario 3: API Token Access
```bash
# Make sure you have a test .env file
echo "API_KEY=sk-test-123" > ~/.env

# Access it while AI tool is running
cat ~/.env

# Expected: API_TOKEN_ACCESS alert (high severity)
```

### Scenario 4: Document Access
```bash
# Create a test document
echo "test" > ~/Documents/test.txt

# Access it while AI tool is running (within the app)
open ~/Documents/test.txt

# Expected: DOCUMENT_ACCESS alert (medium severity)
```

### Scenario 5: Kill Switch
```bash
# Click tray menu → Enable Kill Switch
# Expected:
# 1. Tray icon turns red
# 2. All pipelock traffic is blocked
# 3. Menu label changes to "Disable Kill Switch"
# 4. Any attempts to access internet fail with "blocked by pipelock"
```

### Scenario 6: DLP Pattern Matching
```bash
# Try to send an API key through the proxy
curl --proxy http://127.0.0.1:8888 \
  "http://example.com?key=sk-ant-abc123xyz"

# Expected: DLP_BLOCKED alert (critical severity)
# The request is denied and blocked by pipelock
```

### Scenario 7: LLM Call Detection
```bash
# Start the app
npm run dev

# In another terminal, start Claude Code (or mock it)
HTTPS_PROXY=http://127.0.0.1:8888 curl https://api.anthropic.com/v1/messages

# Expected: LLM_CALL alert (info severity)
# Shows normal API traffic to Claude
```

### Scenario 8: Contacts Access (if AddressBook present)
```bash
# Access the AddressBook database
cat ~/Library/Application\ Support/AddressBook/*.abcddb

# Expected: CONTACTS_ACCESS alert (high severity)
```

## Automated Testing

### Unit Test Structure (to implement)
```typescript
// test/alert-engine.test.ts
import { AlertEngine } from '../src/main/alert-engine';

describe('AlertEngine', () => {
  it('should create DLP alert on pipelock event', () => {
    const engine = new AlertEngine();
    const event = {
      type: 'dlp_match',
      pattern: 'sk-ant-*',
      severity: 'critical',
      description: 'API key detected'
    };
    
    let receivedAlert: Alert | null = null;
    engine.on('alert', (alert) => {
      receivedAlert = alert;
    });
    
    engine.handlePipelockEvent(event);
    
    expect(receivedAlert?.type).toBe(AlertType.DLP_BLOCKED);
    expect(receivedAlert?.severity).toBe(AlertSeverity.CRITICAL);
  });

  it('should deduplicate alerts within 30 second window', () => {
    // Test that duplicate events are ignored
  });

  it('should only alert on file access if AI tool is running', () => {
    // Test correlation logic
  });
});
```

### Integration Test Structure (to implement)
```typescript
// test/integration.test.ts
describe('End-to-end flow', () => {
  it('should monitor file deletion', async () => {
    // 1. Start app
    // 2. Delete a file
    // 3. Wait for alert
    // 4. Check tray notification
    // 5. Verify alert in event window
  });

  it('should block DLP patterns', async () => {
    // 1. Start app
    // 2. Make request with fake secret
    // 3. Verify pipelock blocks it
    // 4. Check alert appears
  });

  it('should correlate file access with running AI tools', async () => {
    // 1. Start app (no AI tools)
    // 2. Access ~/.ssh/
    // 3. Verify NO alert (no running tools)
    // 4. Start mock AI tool
    // 5. Access ~/.ssh/
    // 6. Verify alert now appears
  });
});
```

## Performance Testing

### Monitor memory usage during alerts
```bash
# Start app
npm run dev

# In another terminal, generate alerts
for i in {1..100}; do
  rm ~/test-$i.txt 2>/dev/null
done

# Check memory:
# ps aux | grep "node\|pipelock" | grep -v grep
```

Expected: Memory should not exceed 200MB for main process + 100MB for pipelock

### Monitor file watcher performance
```bash
# Generate many file events
for i in {1..1000}; do
  touch ~/Documents/test-$i.txt
done

# Measure alert latency
# Expected: <1 second from file write to alert
```

## UI Testing (manual)

### Event Window
- [ ] Alerts display in reverse chronological order
- [ ] Severity colors are correct (red/orange/yellow/blue)
- [ ] Timestamps are readable
- [ ] Kill switch button is clickable
- [ ] Window resizes without crashing
- [ ] Scrolling works for >50 alerts

### Tray Icon
- [ ] Icon appears in menu bar
- [ ] Icon changes color on alert (green → yellow)
- [ ] Icon turns red when kill switch enabled
- [ ] Right-click menu appears
- [ ] All menu items are clickable
- [ ] Unread count badge updates

### Shell Setup
- [ ] ~/.sentinel-tray-proxy.sh is created
- [ ] Dialog prompt appears on first launch
- [ ] File path in dialog is correct
- [ ] Sourcing the file works without errors

## Debugging Tips

### Check pipelock is accepting traffic
```bash
curl -v --proxy http://127.0.0.1:8888 https://example.com
```

### Monitor webhook events
```bash
# In one terminal, watch webhook requests
nc -l 127.0.0.1 7890

# In another, trigger an alert
rm ~/test.txt
```

### Check file watcher is working
```bash
# Add debug logging to FileWatcher
// In src/main/file-watcher.ts
watcher.on('change', (filePath) => {
  console.log(`[DEBUG] File changed: ${filePath}`);
  this.handleFileChange(filePath);
});
```

### Test process monitor
```bash
# In one terminal, start a fake AI tool
while true; do echo "dummy"; sleep 1; done &
# Rename it
mv $! claude

# In another, check if it's detected
curl http://localhost:7890/health
```

## Continuous Integration

### Suggested CI workflow
```yaml
# .github/workflows/test.yml
name: Test
on: [push, pull_request]

jobs:
  test:
    runs-on: macos-latest
    steps:
      - uses: actions/checkout@v2
      - uses: actions/setup-node@v2
      - run: npm ci
      - run: npm run build
      - run: npm test  # (once tests are added)
      - run: npm run lint  # (once linting is added)
```

## Known Issues & Limitations

1. **File watcher lag** — High volume of file events (>100/sec) may be dropped by chokidar
   - Workaround: Increase `awaitWriteFinish.stabilityThreshold` in file-watcher.ts

2. **Process detection** — Process name detection is cmdline-based, might miss some tools
   - Workaround: Add tool name to `aiToolNames` array in process-monitor.ts

3. **AddressBook watching** — Requires monitoring .abcddb files directly
   - Workaround: Could use native macOS APIs (FSEvents) for better performance

4. **Kill switch latency** — Takes 1-2 seconds to propagate to pipelock
   - Workaround: Request accepted; blocking starts immediately at pipelock level

## Metrics to Monitor

- Alert latency (file event → alert display)
- Memory usage (main process, pipelock binary, watchers)
- File watcher event rate
- pipelock request rate
- Webhook roundtrip time
- App startup time
- Tray icon responsiveness
