# Ghostty MCP Server - Usage Guide

## Quick Start

### 1. Installation
```bash
cd mcp-ghostty
npm install
npm run build
```

### 2. Configuration

#### Option A: Automatic (Recommended)
Once configured in Claude Desktop, simply ask Claude:
```
"Add the Ghostty MCP server to Claude Desktop configuration"
```

Claude will use the `ghostty_configure_claude_desktop` tool and ask for your consent before modifying the config file.

#### Option B: Manual Configuration

Edit your Claude Desktop config file:

**macOS**: `~/Library/Application Support/Claude/claude_desktop_config.json`

```json
{
  "mcpServers": {
    "ghostty": {
      "command": "node",
      "args": ["/Users/alex/ghostty/mcp-ghostty/build/index.js"]
    }
  }
}
```

Replace the path with the actual absolute path on your system.

### 3. Restart Claude Desktop

After configuration, completely quit and restart Claude Desktop.

## Usage Examples

### Basic Command Execution

**Ask Claude:**
> "Run 'ls -la' in a new Ghostty terminal"

Claude will use `ghostty_execute_command` to create a new window and execute the command.

### Development Workflow

**Ask Claude:**
> "Open a terminal in my project directory ~/projects/myapp and start the dev server with 'npm run dev'"

### Multiple Commands

**Ask Claude:**
> "Create three Ghostty windows: one for the frontend server, one for the backend API, and one for monitoring logs"

### Check Installation

**Ask Claude:**
> "Is Ghostty installed on this system?"

Claude will use `ghostty_check_availability` to verify the installation.

### Working Directory Control

**Ask Claude:**
> "Open a Ghostty terminal in /var/log"

### Custom Environment Variables

**Ask Claude:**
> "Run 'python app.py' with DEBUG=true and PORT=3000"

## Tool Reference

### Available Tools

1. **ghostty_execute_command**
   - Execute any shell command in a new Ghostty window
   - Supports custom working directory and environment variables

2. **ghostty_create_window**
   - Create a new terminal window
   - Optionally specify initial command and working directory

3. **ghostty_create_tab** (macOS only)
   - Create a new tab in the current Ghostty window

4. **ghostty_send_text**
   - Send text to a terminal instance
   - Useful for interactive command input

5. **ghostty_get_instances**
   - List all running Ghostty terminal instances
   - Returns process IDs and instance information

6. **ghostty_check_availability**
   - Verify Ghostty is installed
   - Checks standard installation paths

7. **ghostty_configure_claude_desktop**
   - Auto-configure Claude Desktop MCP settings
   - Requires user consent before modifying config

## Tips & Best Practices

### 1. Use Absolute Paths
When specifying working directories or file paths, use absolute paths for reliability:
```
"Run tests in /Users/alex/projects/myapp/tests"
```

### 2. Combine with Other Tools
The Ghostty MCP server works great with other MCP servers:
```
"Use the filesystem MCP to find Python files, then run each one in a separate Ghostty window"
```

### 3. Long-Running Processes
For long-running processes (servers, monitors), open them in new windows:
```
"Start the Next.js dev server in a new Ghostty window at port 3000"
```

### 4. Environment Variables
Specify environment variables when needed:
```
"Run the app with NODE_ENV=production and API_KEY from my .env file"
```

### 5. Session Management
Get a list of running terminals to manage multiple sessions:
```
"Show me all running Ghostty instances"
```

## Troubleshooting

### Issue: "Ghostty executable not found"

**Solution:**
- Verify Ghostty is installed: `/Applications/Ghostty.app` (macOS)
- Check if ghostty is in PATH: `which ghostty`
- Install from: https://github.com/ghostty-org/ghostty

### Issue: Commands not executing

**Solution:**
- Ensure you're using the full command with arguments
- Check working directory exists
- Verify permissions for the command

### Issue: Config changes not taking effect

**Solution:**
- Completely quit Claude Desktop (not just close window)
- Verify config file path is correct for your platform
- Check JSON syntax in config file

### Issue: Tabs not working on macOS

**Solution:**
- Ensure Ghostty is the active application
- Check System Preferences → Security & Privacy → Accessibility
- Grant permissions if needed

## Advanced Usage

### Custom Shell Scripts

Create a script and execute it:
```
"Create a Ghostty window that runs my deployment script at ~/scripts/deploy.sh"
```

### Monitor System Resources

```
"Open a Ghostty window running 'htop' to monitor system resources"
```

### Database Operations

```
"Start a Ghostty terminal with psql connected to my local database"
```

### Git Operations

```
"Open terminals for each of my projects and run 'git status' in each"
```

## Platform-Specific Notes

### macOS
- Full support for all features
- Tab creation uses AppleScript
- Ghostty typically installed in `/Applications/Ghostty.app`

### Linux
- Command execution and window creation supported
- Tab creation requires DBus integration (coming soon)
- Ghostty typically in `/usr/local/bin/ghostty` or `/usr/bin/ghostty`

### Windows
- Not currently supported
- Contributions welcome!

## Security Considerations

- All commands execute with your user permissions
- No network requests made by the MCP server
- Config file modifications require explicit consent
- Terminal operations are local only

## Getting Help

If you encounter issues:

1. Check Ghostty is installed and accessible
2. Verify Claude Desktop config file syntax
3. Check the console for error messages
4. Ensure paths are absolute, not relative
5. Restart Claude Desktop after config changes

## Next Steps

Now that you have the Ghostty MCP server configured:

1. Try basic commands to get familiar with the tools
2. Integrate into your development workflow
3. Combine with other MCP servers for powerful automation
4. Customize for your specific use cases

Enjoy seamless terminal integration with Claude Desktop!
