/**
 * Status command - Show stats for all watched branches
 */

import chalk from 'chalk';
import { ConfigManager } from '../managers/ConfigManager';
import { LogManager } from '../managers/LogManager';

export function statusCommand(): void {
  const configManager = new ConfigManager();
  const logManager = new LogManager();

  const stats = configManager.getAllStats();

  if (stats.length === 0) {
    console.log(chalk.dim('No stats available yet. Start watching a branch with `pullee watch`'));
    return;
  }

  console.log(chalk.bold('\nPullee Stats\n'));

  stats.forEach((stat) => {
    const successRate =
      stat.totalPulls > 0
        ? ((stat.successfulPulls / stat.totalPulls) * 100).toFixed(1)
        : '0';

    console.log(chalk.cyan(`${stat.targetBranch} <- ${stat.sourceBranch}`));
    console.log(`  Total pulls: ${stat.totalPulls}`);
    console.log(`  Successful: ${chalk.green(stat.successfulPulls)}`);
    console.log(`  Failed: ${chalk.red(stat.failedPulls)}`);
    console.log(`  Success rate: ${successRate}%`);

    if (stat.lastPullTime) {
      const timeAgo = logManager.formatDuration(stat.lastPullTime);
      console.log(`  Last pull: ${timeAgo}`);
    }

    if (stat.lastError) {
      console.log(chalk.red(`  Last error: ${stat.lastError}`));
    }

    console.log('');
  });

  console.log(chalk.dim(`Config stored at: ${configManager.getConfigPath()}\n`));
}
