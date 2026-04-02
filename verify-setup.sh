#!/bin/bash
set -e

echo "🔍 Verifying SentinelTray setup..."
echo

# Check Node.js
if command -v node &> /dev/null; then
  echo "✅ Node.js: $(node --version)"
else
  echo "❌ Node.js not found. Install from https://nodejs.org/"
  exit 1
fi

# Check npm
if command -v npm &> /dev/null; then
  echo "✅ npm: $(npm --version)"
else
  echo "❌ npm not found"
  exit 1
fi

# Check package.json
if [ -f "package.json" ]; then
  echo "✅ package.json found"
else
  echo "❌ package.json not found"
  exit 1
fi

# Check tsconfig.json
if [ -f "tsconfig.json" ]; then
  echo "✅ tsconfig.json found"
else
  echo "❌ tsconfig.json not found"
  exit 1
fi

# Check source files
echo
echo "📁 Checking source files..."
files=(
  "src/main/index.ts"
  "src/main/pipelock-manager.ts"
  "src/main/file-watcher.ts"
  "src/main/process-monitor.ts"
  "src/main/webhook-server.ts"
  "src/main/alert-engine.ts"
  "src/main/tray.ts"
  "src/main/shell-setup.ts"
  "src/main/notifications.ts"
  "src/main/preload.ts"
  "src/renderer/index.html"
  "src/shared/types.ts"
)

for file in "${files[@]}"; do
  if [ -f "$file" ]; then
    echo "✅ $file"
  else
    echo "❌ $file missing"
  fi
done

# Check resources
echo
echo "🎨 Checking resources..."
resources=(
  "resources/pipelock.yaml"
  "resources/entitlements.plist"
)

for file in "${resources[@]}"; do
  if [ -f "$file" ]; then
    echo "✅ $file"
  else
    echo "❌ $file missing"
  fi
done

# Check scripts
echo
echo "🛠️  Checking scripts..."
if [ -f "scripts/download-pipelock.sh" ]; then
  echo "✅ scripts/download-pipelock.sh"
else
  echo "❌ scripts/download-pipelock.sh missing"
fi

# Check documentation
echo
echo "📚 Checking documentation..."
docs=(
  "README.md"
  "QUICKSTART.md"
  "ARCHITECTURE.md"
  "TESTING.md"
)

for file in "${docs[@]}"; do
  if [ -f "$file" ]; then
    echo "✅ $file"
  else
    echo "⚠️  $file missing (not critical)"
  fi
done

echo
echo "✅ Setup verification complete!"
echo
echo "Next steps:"
echo "1. npm install"
echo "2. npm run download-pipelock"
echo "3. npm run dev"
echo
