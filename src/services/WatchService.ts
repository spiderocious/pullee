/**
 * WatchService - Orchestrates the watching and syncing logic
 * Concerned with: polling intervals, coordinating managers, executing sync logic
 */

import { GitManager } from '../managers/GitManager';
import { ConfigManager } from '../managers/ConfigManager';
import { NotificationManager } from '../managers/NotificationManager';
import { LogManager } from '../managers/LogManager';

export class WatchService {
  private gitManager: GitManager;
  private configManager: ConfigManager;
  private notificationManager: NotificationManager;
  private logManager: LogManager;
  private intervalId: NodeJS.Timeout | null = null;

  constructor(
    gitManager: GitManager,
    configManager: ConfigManager,
    notificationManager: NotificationManager,
    logManager: LogManager
  ) {
    this.gitManager = gitManager;
    this.configManager = configManager;
    this.notificationManager = notificationManager;
    this.logManager = logManager;
  }

  /**
   * Perform a one-time sync attempt
   */
  async sync(targetBranch: string, sourceBranch: string): Promise<boolean> {
    try {
      // Check if git repo
      const isRepo = await this.gitManager.isGitRepo();
      if (!isRepo) {
        this.notificationManager.error('Not a Git Repository', 'This directory is not a git repository');
        return false;
      }

      // Check if working directory is clean
      const isClean = await this.gitManager.isClean();
      if (!isClean) {
        this.notificationManager.warning(
          'Uncommitted Changes',
          'You have uncommitted changes. Please commit or stash them first.'
        );
        return false;
      }

      this.notificationManager.consoleInfo(`Checking ${targetBranch} <- ${sourceBranch}...`);

      // Check if we can pull
      const checkResult = await this.gitManager.checkCanPull(targetBranch, sourceBranch);

      if (!checkResult.canPull) {
        // Log failed attempt
        const event = this.logManager.createEvent(
          targetBranch,
          sourceBranch,
          false,
          0,
          checkResult.reason,
          checkResult.conflictFiles
        );
        this.configManager.addEvent(event);
        this.configManager.updateStats(targetBranch, sourceBranch, false, checkResult.reason);

        if (checkResult.reason === 'Already up to date') {
          this.notificationManager.consoleInfo('Already up to date');
        } else if (checkResult.reason.includes('conflict')) {
          this.notificationManager.error(
            'Cannot Pull',
            `${targetBranch} cannot be updated from ${sourceBranch}: ${checkResult.reason}`
          );
        } else {
          this.notificationManager.error('Cannot Pull', checkResult.reason);
        }

        return false;
      }

      // Perform the pull
      this.notificationManager.consoleInfo(`Pulling ${checkResult.commitCount} commits...`);
      await this.gitManager.pull(targetBranch, sourceBranch);

      // Log success
      const event = this.logManager.createEvent(
        targetBranch,
        sourceBranch,
        true,
        checkResult.commitCount
      );
      this.configManager.addEvent(event);
      this.configManager.updateStats(targetBranch, sourceBranch, true);

      this.notificationManager.success(
        'Branch Updated',
        `${targetBranch} pulled ${checkResult.commitCount} commits from ${sourceBranch}`
      );

      return true;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';

      // Log error
      const event = this.logManager.createEvent(
        targetBranch,
        sourceBranch,
        false,
        0,
        errorMessage
      );
      this.configManager.addEvent(event);
      this.configManager.updateStats(targetBranch, sourceBranch, false, errorMessage);

      this.notificationManager.error('Sync Failed', errorMessage);
      return false;
    }
  }

  /**
   * Start watching a branch pair
   */
  async startWatch(targetBranch: string, sourceBranch: string, intervalMinutes: number = 5): Promise<void> {
    // Validate git repo first
    const isRepo = await this.gitManager.isGitRepo();
    if (!isRepo) {
      this.notificationManager.error('Not a Git Repository', 'This directory is not a git repository');
      throw new Error('Not a git repository');
    }

    // Add to config
    this.configManager.addWatch(targetBranch, sourceBranch, intervalMinutes);

    this.notificationManager.consoleBold(
      `\nWatching ${targetBranch} <- ${sourceBranch} (checking every ${intervalMinutes} min)`
    );
    this.notificationManager.consoleDim('Press Ctrl+C to stop\n');

    // Perform initial sync
    await this.sync(targetBranch, sourceBranch);

    // Set up interval
    this.intervalId = setInterval(async () => {
      const timestamp = new Date().toLocaleTimeString();
      this.notificationManager.consoleDim(`[${timestamp}] Checking...`);
      await this.sync(targetBranch, sourceBranch);
    }, intervalMinutes * 60 * 1000);

    // Keep process alive
    await this.keepAlive();
  }

  /**
   * Stop watching
   */
  stopWatch(): void {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
  }

  /**
   * Keep process alive
   */
  private async keepAlive(): Promise<void> {
    return new Promise(() => {
      // This promise never resolves, keeping the process alive
      // Process will exit when user hits Ctrl+C
    });
  }
}
