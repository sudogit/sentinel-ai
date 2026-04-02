#!/bin/bash
set -e

RESOURCES_DIR="resources"
mkdir -p "$RESOURCES_DIR"

# Get the latest pipelock release tag (macOS-compatible)
LATEST_TAG=$(curl -s https://api.github.com/repos/luckyPipewrench/pipelock/releases/latest | grep '"tag_name"' | sed -E 's/.*"tag_name": "([^"]+)".*/\1/' | head -1)

if [ -z "$LATEST_TAG" ]; then
  echo "❌ Failed to fetch latest pipelock release"
  exit 1
fi

DOWNLOAD_URL="https://github.com/luckyPipewrench/pipelock/releases/download/$LATEST_TAG"

echo "📥 Downloading pipelock $LATEST_TAG..."

# Download darwin-arm64
echo "Downloading darwin-arm64..."
curl -L -o "$RESOURCES_DIR/pipelock-darwin-arm64" \
  "$DOWNLOAD_URL/pipelock-darwin-arm64" 2>/dev/null || echo "Note: arm64 may not be available"
[ -f "$RESOURCES_DIR/pipelock-darwin-arm64" ] && chmod +x "$RESOURCES_DIR/pipelock-darwin-arm64"

# Download darwin-amd64
echo "Downloading darwin-amd64..."
curl -L -o "$RESOURCES_DIR/pipelock-darwin-amd64" \
  "$DOWNLOAD_URL/pipelock-darwin-amd64" 2>/dev/null || echo "Note: amd64 may not be available"
[ -f "$RESOURCES_DIR/pipelock-darwin-amd64" ] && chmod +x "$RESOURCES_DIR/pipelock-darwin-amd64"

echo "✅ pipelock download script completed"
