/**
 * History command - Show pull event history
 */

import chalk from 'chalk';
import { ConfigManager } from '../managers/ConfigManager';
import { LogManager } from '../managers/LogManager';

export function historyCommand(targetBranch?: string, options: { limit?: number } = {}): void {
  const configManager = new ConfigManager();
  const logManager = new LogManager();

  let events = targetBranch
    ? configManager.getEventsByBranch(targetBranch)
    : configManager.getEvents();

  // Sort by timestamp descending (newest first)
  events = events.sort((a, b) => b.timestamp - a.timestamp);

  // Apply limit
  const limit = options.limit || 20;
  events = events.slice(0, limit);

  if (events.length === 0) {
    console.log(chalk.dim('No history available yet.'));
    return;
  }

  console.log(chalk.bold('\nPull History\n'));

  events.forEach((event, index) => {
    const timeStr = logManager.formatDuration(event.timestamp);
    const dateStr = logManager.formatTimestamp(event.timestamp);

    if (event.success) {
      console.log(
        chalk.green('[SUCCESS]'),
        `${event.targetBranch} <- ${event.sourceBranch}`,
        chalk.dim(`(${event.commitsPulled} commits)`)
      );
    } else {
      console.log(
        chalk.red('[FAILED]'),
        `${event.targetBranch} <- ${event.sourceBranch}`,
        chalk.dim(`- ${event.error}`)
      );
    }

    console.log(chalk.dim(`   ${timeStr} - ${dateStr}`));

    if (index < events.length - 1) {
      console.log('');
    }
  });

  console.log(chalk.dim(`\nShowing ${events.length} most recent events\n`));
}
