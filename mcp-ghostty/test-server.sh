#!/bin/bash

# Simple test script to verify the MCP server starts correctly
# This sends a "tools/list" request to test the server

echo "Testing Ghostty MCP Server..."
echo ""

# Create a test request
echo '{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2024-11-05","capabilities":{},"clientInfo":{"name":"test","version":"1.0.0"}}}' | node build/index.js &
PID=$!

sleep 2

if ps -p $PID > /dev/null; then
    echo "✓ Server started successfully (PID: $PID)"
    kill $PID 2>/dev/null
    echo "✓ Server stopped"
    exit 0
else
    echo "✗ Server failed to start"
    exit 1
fi
