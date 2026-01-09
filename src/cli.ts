#!/usr/bin/env node

/**
 * Pullee CLI - Main entry point
 */

import { Command } from 'commander';
import { watchCommand } from './commands/watch';
import { syncCommand } from './commands/sync';
import { statusCommand } from './commands/status';
import { historyCommand } from './commands/history';

const program = new Command();

program
  .name('pullee')
  .description('A git tool to keep branches up to date automatically')
  .version('1.0.0');

// Watch command
program
  .command('watch <target> <source>')
  .description('Watch and automatically sync target branch from source branch')
  .option('-i, --interval <minutes>', 'Check interval in minutes (default: 5)', '5')
  .action((target: string, source: string, options: { interval?: string }) => {
    const interval = options.interval ? parseInt(options.interval, 10) : 5;
    watchCommand(target, source, { interval }).catch(() => {
      process.exit(1);
    });
  });

// Sync command
program
  .command('sync <target> <source>')
  .description('One-time sync of target branch from source branch')
  .action((target: string, source: string) => {
    syncCommand(target, source).catch(() => {
      process.exit(1);
    });
  });

// Status command
program
  .command('status')
  .description('Show statistics for all watched branches')
  .action(() => {
    statusCommand();
  });

// History command
program
  .command('history [branch]')
  .description('Show pull event history')
  .option('-l, --limit <number>', 'Number of events to show (default: 20)', '20')
  .action((branch?: string, options?: { limit?: string }) => {
    const limit = options?.limit ? parseInt(options.limit, 10) : 20;
    historyCommand(branch, { limit });
  });

// Parse arguments
program.parse(process.argv);

// Show help if no command provided
if (!process.argv.slice(2).length) {
  program.outputHelp();
}
