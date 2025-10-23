#!/usr/bin/env node

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  Tool,
} from '@modelcontextprotocol/sdk/types.js';
import { GhosttyController } from './ghostty-controller.js';
import { ConfigManager } from './config-manager.js';
import * as path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Initialize controllers
const ghosttyController = new GhosttyController();
const configManager = new ConfigManager();

// Define available tools
const tools: Tool[] = [
  {
    name: 'ghostty_execute_command',
    description:
      'Execute a command in a new Ghostty terminal window. This creates a new window and runs the specified command.',
    inputSchema: {
      type: 'object',
      properties: {
        command: {
          type: 'string',
          description: 'The command to execute (e.g., "ls -la", "python script.py")',
        },
        workingDirectory: {
          type: 'string',
          description: 'Optional working directory for the command',
        },
        env: {
          type: 'object',
          description: 'Optional environment variables as key-value pairs',
          additionalProperties: { type: 'string' },
        },
      },
      required: ['command'],
    },
  },
  {
    name: 'ghostty_send_text',
    description:
      'Send text input to a Ghostty terminal. This can be used to type text into the terminal.',
    inputSchema: {
      type: 'object',
      properties: {
        text: {
          type: 'string',
          description: 'The text to send to the terminal',
        },
      },
      required: ['text'],
    },
  },
  {
    name: 'ghostty_create_window',
    description:
      'Create a new Ghostty terminal window, optionally with a command to execute or a specific working directory.',
    inputSchema: {
      type: 'object',
      properties: {
        command: {
          type: 'string',
          description: 'Optional command to execute in the new window',
        },
        workingDirectory: {
          type: 'string',
          description: 'Optional working directory for the new window',
        },
      },
    },
  },
  {
    name: 'ghostty_create_tab',
    description:
      'Create a new tab in the current Ghostty window (macOS only). On Linux, this requires DBus integration.',
    inputSchema: {
      type: 'object',
      properties: {
        command: {
          type: 'string',
          description: 'Optional command to execute in the new tab',
        },
      },
    },
  },
  {
    name: 'ghostty_get_instances',
    description:
      'Get information about running Ghostty terminal instances, including process IDs.',
    inputSchema: {
      type: 'object',
      properties: {},
    },
  },
  {
    name: 'ghostty_configure_claude_desktop',
    description:
      'Add this MCP server to Claude Desktop configuration. This will modify the claude_desktop_config.json file to enable Ghostty integration.',
    inputSchema: {
      type: 'object',
      properties: {
        enable: {
          type: 'boolean',
          description: 'Set to true to enable, false to disable',
          default: true,
        },
      },
    },
  },
  {
    name: 'ghostty_check_availability',
    description:
      'Check if Ghostty terminal is installed and available on this system.',
    inputSchema: {
      type: 'object',
      properties: {},
    },
  },
];

// Create server instance
const server = new Server(
  {
    name: 'mcp-ghostty',
    version: '0.1.0',
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

// Handle tool listing
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return { tools };
});

// Handle tool calls
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  try {
    switch (name) {
      case 'ghostty_execute_command': {
        const { command, workingDirectory, env } = args as {
          command: string;
          workingDirectory?: string;
          env?: Record<string, string>;
        };

        const result = await ghosttyController.executeCommand({
          command,
          workingDirectory,
          env,
          waitForCompletion: false,
        });

        return {
          content: [{ type: 'text', text: result }],
        };
      }

      case 'ghostty_send_text': {
        const { text } = args as { text: string };
        const result = await ghosttyController.sendText(text);

        return {
          content: [{ type: 'text', text: result }],
        };
      }

      case 'ghostty_create_window': {
        const { command, workingDirectory } = args as {
          command?: string;
          workingDirectory?: string;
        };

        const result = await ghosttyController.createWindow(command, workingDirectory);

        return {
          content: [{ type: 'text', text: result }],
        };
      }

      case 'ghostty_create_tab': {
        const { command } = args as { command?: string };
        const result = await ghosttyController.createTab(command);

        return {
          content: [{ type: 'text', text: result }],
        };
      }

      case 'ghostty_get_instances': {
        const instances = await ghosttyController.getInstanceInfo();

        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(instances, null, 2),
            },
          ],
        };
      }

      case 'ghostty_configure_claude_desktop': {
        const { enable = true } = args as { enable?: boolean };

        if (enable) {
          // Get the path to this server's built index.js
          const serverPath = path.join(__dirname, 'index.js');

          // Check if already configured
          const isConfigured = await configManager.isGhosttyConfigured();

          if (isConfigured) {
            return {
              content: [
                {
                  type: 'text',
                  text: 'Ghostty MCP server is already configured in Claude Desktop.',
                },
              ],
            };
          }

          // Add to config
          await configManager.addGhosttyServer(serverPath);

          const configPath = configManager.getConfigPathForDisplay();

          return {
            content: [
              {
                type: 'text',
                text: `Successfully added Ghostty MCP server to Claude Desktop configuration.\n\nConfig file: ${configPath}\n\nPlease restart Claude Desktop to apply the changes.`,
              },
            ],
          };
        } else {
          // Remove from config
          await configManager.removeGhosttyServer();

          return {
            content: [
              {
                type: 'text',
                text: 'Successfully removed Ghostty MCP server from Claude Desktop configuration.\n\nPlease restart Claude Desktop to apply the changes.',
              },
            ],
          };
        }
      }

      case 'ghostty_check_availability': {
        const available = await ghosttyController.isAvailable();

        if (available) {
          return {
            content: [
              {
                type: 'text',
                text: 'Ghostty terminal is installed and available.',
              },
            ],
          };
        } else {
          return {
            content: [
              {
                type: 'text',
                text: 'Ghostty terminal is not found. Please ensure Ghostty is installed on your system.',
              },
            ],
          };
        }
      }

      default:
        throw new Error(`Unknown tool: ${name}`);
    }
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    return {
      content: [{ type: 'text', text: `Error: ${errorMessage}` }],
      isError: true,
    };
  }
});

// Start server
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);

  // Log to stderr so it doesn't interfere with MCP communication
  console.error('Ghostty MCP server running on stdio');
}

main().catch((error) => {
  console.error('Fatal error:', error);
  process.exit(1);
});
