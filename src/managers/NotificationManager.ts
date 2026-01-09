/**
 * NotificationManager - Handles all user notifications
 * Concerned with: OS notifications, console output formatting
 */

import notifier from 'node-notifier';
import chalk from 'chalk';

export class NotificationManager {
  /**
   * Send OS notification
   */
  notify(title: string, message: string, isError: boolean = false): void {
    notifier.notify({
      title: `Pullee: ${title}`,
      message,
      sound: isError ? 'Basso' : 'Glass',
      icon: undefined,
    });
  }

  /**
   * Success notification
   */
  success(title: string, message: string): void {
    this.notify(title, message, false);
    this.consoleSuccess(message);
  }

  /**
   * Error notification
   */
  error(title: string, message: string): void {
    this.notify(title, message, true);
    this.consoleError(message);
  }

  /**
   * Warning notification
   */
  warning(title: string, message: string): void {
    this.notify(title, message, false);
    this.consoleWarning(message);
  }

  /**
   * Info notification
   */
  info(title: string, message: string): void {
    this.notify(title, message, false);
    this.consoleInfo(message);
  }

  // Console output helpers
  consoleSuccess(message: string): void {
    console.log(chalk.green('[SUCCESS]'), message);
  }

  consoleError(message: string): void {
    console.log(chalk.red('[ERROR]'), message);
  }

  consoleWarning(message: string): void {
    console.log(chalk.yellow('[WARNING]'), message);
  }

  consoleInfo(message: string): void {
    console.log(chalk.blue('[INFO]'), message);
  }

  consoleLog(message: string): void {
    console.log(message);
  }

  consoleBold(message: string): void {
    console.log(chalk.bold(message));
  }

  consoleDim(message: string): void {
    console.log(chalk.dim(message));
  }
}
