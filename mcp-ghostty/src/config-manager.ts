import * as fs from 'fs/promises';
import * as path from 'path';
import * as os from 'os';
import type { ClaudeDesktopConfig } from './types.js';

export class ConfigManager {
  /**
   * Get the path to Claude Desktop's MCP config file
   */
  private getConfigPath(): string {
    const platform = os.platform();
    const homeDir = os.homedir();

    switch (platform) {
      case 'darwin':
        return path.join(homeDir, 'Library', 'Application Support', 'Claude', 'claude_desktop_config.json');
      case 'win32':
        return path.join(process.env.APPDATA || path.join(homeDir, 'AppData', 'Roaming'), 'Claude', 'claude_desktop_config.json');
      case 'linux':
        return path.join(homeDir, '.config', 'Claude', 'claude_desktop_config.json');
      default:
        throw new Error(`Unsupported platform: ${platform}`);
    }
  }

  /**
   * Read the Claude Desktop config file
   */
  async readConfig(): Promise<ClaudeDesktopConfig> {
    const configPath = this.getConfigPath();

    try {
      const content = await fs.readFile(configPath, 'utf-8');
      return JSON.parse(content);
    } catch (error: any) {
      if (error.code === 'ENOENT') {
        // Config file doesn't exist, return empty config
        return { mcpServers: {} };
      }
      throw new Error(`Failed to read config: ${error.message}`);
    }
  }

  /**
   * Write the Claude Desktop config file
   */
  async writeConfig(config: ClaudeDesktopConfig): Promise<void> {
    const configPath = this.getConfigPath();

    try {
      // Ensure directory exists
      await fs.mkdir(path.dirname(configPath), { recursive: true });

      // Write config with pretty formatting
      await fs.writeFile(configPath, JSON.stringify(config, null, 2), 'utf-8');
    } catch (error: any) {
      throw new Error(`Failed to write config: ${error.message}`);
    }
  }

  /**
   * Add or update the Ghostty MCP server configuration
   */
  async addGhosttyServer(serverPath: string): Promise<void> {
    const config = await this.readConfig();

    // Add or update the ghostty server
    config.mcpServers['ghostty'] = {
      command: 'node',
      args: [serverPath]
    };

    await this.writeConfig(config);
  }

  /**
   * Remove the Ghostty MCP server configuration
   */
  async removeGhosttyServer(): Promise<void> {
    const config = await this.readConfig();

    delete config.mcpServers['ghostty'];

    await this.writeConfig(config);
  }

  /**
   * Check if the Ghostty MCP server is configured
   */
  async isGhosttyConfigured(): Promise<boolean> {
    try {
      const config = await this.readConfig();
      return 'ghostty' in config.mcpServers;
    } catch {
      return false;
    }
  }

  /**
   * Get the config file path (for user reference)
   */
  getConfigPathForDisplay(): string {
    return this.getConfigPath();
  }
}
