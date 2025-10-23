import { exec, spawn } from 'child_process';
import { promisify } from 'util';
import * as os from 'os';
import * as fs from 'fs/promises';
import * as path from 'path';
import type { ExecuteCommandOptions, GhosttyInstance } from './types.js';

const execAsync = promisify(exec);

export class GhosttyController {
  private platform: string;

  constructor() {
    this.platform = os.platform();
  }

  /**
   * Execute a command in a new Ghostty window
   */
  async executeCommand(options: ExecuteCommandOptions): Promise<string> {
    const { command, workingDirectory, env } = options;

    try {
      // Build the ghostty command
      const args: string[] = [];

      if (workingDirectory) {
        args.push(`--working-directory=${workingDirectory}`);
      }

      // Add command to execute using -e flag
      // Wrap the command in sh -c to ensure proper shell interpretation
      args.push('-e');
      args.push('sh');
      args.push('-c');
      args.push(command);

      // Execute ghostty
      if (this.platform === 'darwin') {
        // macOS: Use open command
        const fullCommand = `open -na Ghostty.app --args ${args.join(' ')}`;
        const execEnv = { ...process.env, ...env };
        const { stdout, stderr } = await execAsync(fullCommand, { env: execEnv });
        return `Command executed successfully${stdout ? `\n${stdout}` : ''}${stderr ? `\nWarnings: ${stderr}` : ''}`;
      } else {
        // Linux: Use ghostty executable directly
        const ghosttyPath = await this.findGhosttyExecutable();
        const fullCommand = `"${ghosttyPath}" ${args.join(' ')}`;
        const execEnv = { ...process.env, ...env };
        const { stdout, stderr } = await execAsync(fullCommand, { env: execEnv });
        return `Command executed successfully${stdout ? `\n${stdout}` : ''}${stderr ? `\nWarnings: ${stderr}` : ''}`;
      }
    } catch (error) {
      throw new Error(`Failed to execute command: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  /**
   * Send text to a Ghostty terminal via OSC 52 (clipboard) or other methods
   */
  async sendText(text: string, targetWindow?: string): Promise<string> {
    // For now, we'll create a temporary script and execute it
    // A more sophisticated approach would use AppleScript on macOS or DBus on Linux

    try {
      const tmpDir = os.tmpdir();
      const scriptPath = path.join(tmpDir, `ghostty-send-${Date.now()}.sh`);

      // Create a script that sends the text
      const script = `#!/bin/bash\nprintf '%s' ${JSON.stringify(text)}\n`;
      await fs.writeFile(scriptPath, script, { mode: 0o755 });

      const result = await this.executeCommand({
        command: `bash ${scriptPath}`,
        waitForCompletion: true
      });

      // Clean up
      await fs.unlink(scriptPath).catch(() => {});

      return result;
    } catch (error) {
      throw new Error(`Failed to send text: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  /**
   * Create a new Ghostty window
   */
  async createWindow(command?: string, workingDirectory?: string): Promise<string> {
    try {
      const args: string[] = [];

      if (workingDirectory) {
        args.push(`--working-directory=${workingDirectory}`);
      }

      if (command) {
        // Wrap the command in sh -c to ensure proper shell interpretation
        args.push('-e');
        args.push('sh');
        args.push('-c');
        args.push(command);
      }

      if (this.platform === 'darwin') {
        // macOS: Use open command
        const fullCommand = `open -na Ghostty.app${args.length > 0 ? ' --args ' + args.join(' ') : ''}`;
        await execAsync(fullCommand);
      } else {
        // Linux: Use ghostty executable directly
        const ghosttyPath = await this.findGhosttyExecutable();
        const fullCommand = `"${ghosttyPath}" ${args.join(' ')}`;
        await execAsync(fullCommand);
      }

      return `New Ghostty window created${command ? ` with command: ${command}` : ''}`;
    } catch (error) {
      throw new Error(`Failed to create window: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  /**
   * Create a new Ghostty tab (sends action via IPC on Linux, or uses AppleScript on macOS)
   */
  async createTab(command?: string): Promise<string> {
    try {
      if (this.platform === 'darwin') {
        // macOS: Use AppleScript
        const script = `tell application "Ghostty" to activate\ntell application "System Events" to keystroke "t" using {command down}`;
        await execAsync(`osascript -e '${script}'`);
        return 'New tab created (macOS)';
      } else if (this.platform === 'linux') {
        // Linux: This would require DBus integration
        // For now, we'll use keyboard shortcut simulation as fallback
        return 'Tab creation on Linux requires DBus integration (not yet implemented)';
      } else {
        throw new Error(`Platform ${this.platform} not supported`);
      }
    } catch (error) {
      throw new Error(`Failed to create tab: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  /**
   * Get information about running Ghostty instances
   */
  async getInstanceInfo(): Promise<GhosttyInstance[]> {
    try {
      if (this.platform === 'darwin') {
        // macOS: Use ps to find Ghostty processes
        const { stdout } = await execAsync('ps aux | grep -i "[G]hostty" || true');
        const lines = stdout.trim().split('\n').filter(line => line.length > 0);

        return lines.map((line, index) => ({
          id: `ghostty-${index}`,
          pid: parseInt(line.trim().split(/\s+/)[1])
        }));
      } else if (this.platform === 'linux') {
        // Linux: Use ps and DBus
        const { stdout } = await execAsync('ps aux | grep -i "[g]hostty" || true');
        const lines = stdout.trim().split('\n').filter(line => line.length > 0);

        return lines.map((line, index) => ({
          id: `ghostty-${index}`,
          pid: parseInt(line.trim().split(/\s+/)[1])
        }));
      }

      return [];
    } catch (error) {
      throw new Error(`Failed to get instance info: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  /**
   * Find the Ghostty executable
   */
  private async findGhosttyExecutable(): Promise<string> {
    const possiblePaths = [
      '/Applications/Ghostty.app/Contents/MacOS/ghostty',
      '/usr/local/bin/ghostty',
      '/usr/bin/ghostty',
      path.join(os.homedir(), '.local/bin/ghostty'),
      path.join(os.homedir(), 'Applications/Ghostty.app/Contents/MacOS/ghostty'),
    ];

    // Try which command first
    try {
      const { stdout } = await execAsync('which ghostty');
      const execPath = stdout.trim();
      if (execPath) {
        return execPath;
      }
    } catch {
      // Continue to check possible paths
    }

    // Check possible paths
    for (const p of possiblePaths) {
      try {
        await fs.access(p, fs.constants.X_OK);
        return p;
      } catch {
        continue;
      }
    }

    throw new Error('Ghostty executable not found. Please ensure Ghostty is installed.');
  }

  /**
   * Check if Ghostty is available
   */
  async isAvailable(): Promise<boolean> {
    try {
      await this.findGhosttyExecutable();
      return true;
    } catch {
      return false;
    }
  }
}
