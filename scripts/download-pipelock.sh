#!/bin/bash
set -e

RESOURCES_DIR="resources"
TEMP_DIR=$(mktemp -d)
trap "rm -rf $TEMP_DIR" EXIT

mkdir -p "$RESOURCES_DIR"

# Get the latest pipelock release tag
LATEST_TAG=$(curl -s https://api.github.com/repos/luckyPipewrench/pipelock/releases/latest | grep '"tag_name"' | sed -E 's/.*"tag_name": "([^"]+)".*/\1/' | head -1)

if [ -z "$LATEST_TAG" ]; then
  echo "❌ Failed to fetch latest pipelock release"
  exit 1
fi

DOWNLOAD_URL="https://github.com/luckyPipewrench/pipelock/releases/download/$LATEST_TAG"

echo "📥 Downloading pipelock $LATEST_TAG..."

# Download and extract darwin-arm64
echo "Downloading darwin-arm64..."
if curl -L -o "$TEMP_DIR/pipelock-darwin-arm64.tar.gz" \
  "$DOWNLOAD_URL/pipelock_$(echo $LATEST_TAG | sed 's/^v//')_darwin_arm64.tar.gz" 2>/dev/null; then
  tar -xzf "$TEMP_DIR/pipelock-darwin-arm64.tar.gz" -C "$TEMP_DIR" && \
  mv "$TEMP_DIR/pipelock" "$RESOURCES_DIR/pipelock-darwin-arm64" && \
  chmod +x "$RESOURCES_DIR/pipelock-darwin-arm64"
else
  echo "Note: darwin-arm64 download failed"
fi

# Download and extract darwin-amd64
echo "Downloading darwin-amd64..."
if curl -L -o "$TEMP_DIR/pipelock-darwin-amd64.tar.gz" \
  "$DOWNLOAD_URL/pipelock_$(echo $LATEST_TAG | sed 's/^v//')_darwin_amd64.tar.gz" 2>/dev/null; then
  tar -xzf "$TEMP_DIR/pipelock-darwin-amd64.tar.gz" -C "$TEMP_DIR" && \
  mv "$TEMP_DIR/pipelock" "$RESOURCES_DIR/pipelock-darwin-amd64" && \
  chmod +x "$RESOURCES_DIR/pipelock-darwin-amd64"
else
  echo "Note: darwin-amd64 download failed"
fi

echo "✅ pipelock download script completed"
