/**
 * Watch command - Start watching a branch pair
 */

import { GitManager } from '../managers/GitManager';
import { ConfigManager } from '../managers/ConfigManager';
import { NotificationManager } from '../managers/NotificationManager';
import { LogManager } from '../managers/LogManager';
import { WatchService } from '../services/WatchService';

export async function watchCommand(
  targetBranch: string,
  sourceBranch: string,
  options: { interval?: number }
): Promise<void> {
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

  const intervalMinutes = options.interval || 5;

  try {
    await watchService.startWatch(targetBranch, sourceBranch, intervalMinutes);
  } catch (error) {
    process.exit(1);
  }
}
