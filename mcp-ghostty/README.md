# MCP Ghostty - Terminal Integration for Claude Desktop

An MCP (Model Context Protocol) server that enables Claude Desktop to interact with the [Ghostty](https://github.com/ghostty-org/ghostty) terminal emulator.

## Features

- **Execute Commands**: Run commands in new Ghostty terminal windows
- **Create Windows/Tabs**: Launch new terminal windows or tabs programmatically
- **Send Text**: Send text input to terminal instances
- **Instance Management**: Query running Ghostty instances
- **Auto-Configuration**: Automatically configure Claude Desktop with user consent

## Prerequisites

- [Ghostty terminal](https://github.com/ghostty-org/ghostty) installed on your system
- [Claude Desktop](https://claude.ai/download) application
- Node.js 18+ and npm

## Installation

1. Navigate to the MCP server directory:
```bash
cd mcp-ghostty
```

2. Install dependencies:
```bash
npm install
```

3. Build the TypeScript code:
```bash
npm run build
```

## Configuration

### Automatic Configuration (Recommended)

Once the MCP server is running in Claude Desktop, you can use the `ghostty_configure_claude_desktop` tool to automatically add it to your configuration. Claude will ask for your consent before modifying the config file.

### Manual Configuration

Alternatively, you can manually add the server to your Claude Desktop configuration:

**macOS**: `~/Library/Application Support/Claude/claude_desktop_config.json`
**Linux**: `~/.config/Claude/claude_desktop_config.json`
**Windows**: `%APPDATA%\Claude\claude_desktop_config.json`

Add the following to your config file:

```json
{
  "mcpServers": {
    "ghostty": {
      "command": "node",
      "args": ["/absolute/path/to/mcp-ghostty/build/index.js"]
    }
  }
}
```

Replace `/absolute/path/to/mcp-ghostty` with the actual path to this directory.

After configuring, restart Claude Desktop.

## Available Tools

### `ghostty_execute_command`
Execute a command in a new Ghostty terminal window.

**Parameters:**
- `command` (required): The command to execute (e.g., "ls -la", "python script.py")
- `workingDirectory` (optional): Working directory for the command
- `env` (optional): Environment variables as key-value pairs

**Example:**
```
Execute "npm install" in the project directory
```

### `ghostty_send_text`
Send text input to a Ghostty terminal.

**Parameters:**
- `text` (required): The text to send

**Example:**
```
Send "echo 'Hello World'" to the terminal
```

### `ghostty_create_window`
Create a new Ghostty terminal window.

**Parameters:**
- `command` (optional): Command to execute in the new window
- `workingDirectory` (optional): Working directory for the new window

**Example:**
```
Create a new terminal window in ~/projects
```

### `ghostty_create_tab`
Create a new tab in the current Ghostty window (macOS only).

**Parameters:**
- `command` (optional): Command to execute in the new tab

**Note:** Linux support requires DBus integration (planned).

### `ghostty_get_instances`
Get information about running Ghostty terminal instances.

**Returns:** JSON array of instances with process IDs.

### `ghostty_configure_claude_desktop`
Add or remove this MCP server from Claude Desktop configuration.

**Parameters:**
- `enable` (optional, default: true): Set to true to enable, false to disable

**Note:** This tool modifies the Claude Desktop config file. You will be prompted for consent.

### `ghostty_check_availability`
Check if Ghostty terminal is installed and available.

**Returns:** Availability status message.

## Usage Examples

### Execute a Command
Ask Claude:
```
Please run "git status" in a new Ghostty window
```

### Open Development Environment
Ask Claude:
```
Open a new Ghostty window in ~/projects/myapp and run "npm run dev"
```

### Check Ghostty Installation
Ask Claude:
```
Check if Ghostty is installed on this system
```

### Configure Claude Desktop
Ask Claude:
```
Add the Ghostty MCP server to Claude Desktop configuration
```

## Platform Support

- **macOS**: Full support with AppleScript integration for advanced features
- **Linux**: Basic support (DBus integration for tabs coming soon)
- **Windows**: Not yet supported (contributions welcome!)

## Development

### Watch Mode
During development, you can use watch mode to automatically rebuild on changes:

```bash
npm run watch
```

### Project Structure

```
mcp-ghostty/
├── src/
│   ├── index.ts              # Main MCP server
│   ├── ghostty-controller.ts # Ghostty interaction logic
│   ├── config-manager.ts     # Claude Desktop config management
│   └── types.ts              # TypeScript type definitions
├── build/                     # Compiled JavaScript (generated)
├── package.json
├── tsconfig.json
└── README.md
```

## Security & Privacy

- This MCP server runs locally on your machine
- It only interacts with your local Ghostty terminal instances
- Config file modifications require explicit user consent through Claude
- All terminal operations are executed with your user permissions

## Troubleshooting

### "Ghostty executable not found"
Ensure Ghostty is installed and accessible in your PATH, or located in one of these standard locations:
- macOS: `/Applications/Ghostty.app/Contents/MacOS/ghostty`
- Linux: `/usr/local/bin/ghostty` or `/usr/bin/ghostty`

### "Config file not found"
Make sure Claude Desktop is installed and has been run at least once to create the config directory.

### Changes not taking effect
After modifying the configuration, restart Claude Desktop completely.

## Contributing

Contributions are welcome! Areas for improvement:
- Windows support
- Linux DBus integration for tab management
- Enhanced terminal output capture
- Bidirectional communication with terminals

## License

MIT

## Related Projects

- [Ghostty Terminal](https://github.com/ghostty-org/ghostty) - Fast, native, feature-rich terminal emulator
- [Model Context Protocol](https://modelcontextprotocol.io/) - Protocol for AI-application integration

## Acknowledgments

Built for the Ghostty terminal emulator by Mitchell Hashimoto and contributors.
