/**
 * Sync command - One-time sync attempt
 */

import { GitManager } from '../managers/GitManager';
import { ConfigManager } from '../managers/ConfigManager';
import { NotificationManager } from '../managers/NotificationManager';
import { LogManager } from '../managers/LogManager';
import { WatchService } from '../services/WatchService';

export async function syncCommand(targetBranch: string, sourceBranch: string): Promise<void> {
  const gitManager = new GitManager();
  const configManager = new ConfigManager();
  const notificationManager = new NotificationManager();
  const logManager = new LogManager();
  const watchService = new WatchService(
    gitManager,
    configManager,
    notificationManager,
    logManager
  );

  const success = await watchService.sync(targetBranch, sourceBranch);
  process.exit(success ? 0 : 1);
}
