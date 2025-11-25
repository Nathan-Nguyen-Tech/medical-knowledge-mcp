#!/bin/bash

# Medical Knowledge MCP Server Setup Script
# This script helps users clone and setup both repositories

set -e  # Exit on error

echo "=================================================="
echo "  Medical Knowledge MCP Server Setup"
echo "=================================================="
echo ""

# Configuration - UPDATE THESE WITH YOUR ACTUAL REPO URLS
KB_REPO_URL="https://github.com/Nathan-Nguyen-Tech/MD-Knowledge-Base.git"
MCP_REPO_URL="https://github.com/Nathan-Nguyen-Tech/medical-knowledge-mcp.git"

# Get install directory
if [ -z "$1" ]; then
  INSTALL_DIR="$HOME/MD Knowledge Base"
else
  INSTALL_DIR="$1"
fi

echo "Installation directory: $INSTALL_DIR"
echo ""

# Create base directory
mkdir -p "$INSTALL_DIR"
cd "$INSTALL_DIR"

# Clone Knowledge Base
if [ ! -d "MD-Knowledge-Base" ]; then
  echo "📥 Cloning Knowledge Base..."
  git clone "$KB_REPO_URL" "MD-Knowledge-Base"
  echo "✅ Knowledge Base cloned"
else
  echo "✅ Knowledge Base already exists"
fi

echo ""

# Clone MCP Server
if [ ! -d "medical-knowledge-mcp" ]; then
  echo "📥 Cloning MCP Server..."
  git clone "$MCP_REPO_URL" "medical-knowledge-mcp"
  echo "✅ MCP Server cloned"
else
  echo "✅ MCP Server already exists"
fi

echo ""

# Install dependencies
echo "📦 Installing dependencies..."
cd "medical-knowledge-mcp"
npm install

echo ""

# Build
echo "🔨 Building MCP Server..."
npm run build

echo ""

# Generate Claude Desktop config
echo "⚙️  Generating Claude Desktop configuration..."

CONFIG_FILE="claude_desktop_config.json"
MCP_PATH="$(pwd)/build/index.js"
KB_PATH="$(cd .. && pwd)/MD-Knowledge-Base"

cat > "$CONFIG_FILE" << EOF
{
  "mcpServers": {
    "medical-knowledge": {
      "command": "node",
      "args": ["$MCP_PATH"],
      "env": {
        "KNOWLEDGE_BASE_PATH": "$KB_PATH"
      }
    }
  }
}
EOF

echo "✅ Configuration generated: $CONFIG_FILE"
echo ""

# Show next steps
echo "=================================================="
echo "  ✅ Setup Complete!"
echo "=================================================="
echo ""
echo "Next steps:"
echo ""
echo "1. Copy configuration to Claude Desktop:"
echo "   macOS: cp $CONFIG_FILE ~/Library/Application\ Support/Claude/claude_desktop_config.json"
echo "   Linux: cp $CONFIG_FILE ~/.config/Claude/claude_desktop_config.json"
echo ""
echo "2. Restart Claude Desktop (Quit and reopen)"
echo ""
echo "3. Verify connection:"
echo "   - Look for MCP icon (🔨) in bottom-right"
echo "   - Try: \"How many files in knowledge base?\""
echo ""
echo "4. To update in the future:"
echo "   - In Claude: \"Pull latest updates\" or \"Sync repositories\""
echo ""
echo "=================================================="
