export interface GhosttyInstance {
  id: string;
  class?: string;
  pid?: number;
}

export interface ExecuteCommandOptions {
  command: string;
  workingDirectory?: string;
  env?: Record<string, string>;
  waitForCompletion?: boolean;
}

export interface ClaudeDesktopConfig {
  mcpServers: {
    [key: string]: {
      command: string;
      args?: string[];
      env?: Record<string, string>;
    };
  };
}
