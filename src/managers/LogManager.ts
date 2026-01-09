/**
 * LogManager - Handles event logging and history
 * Concerned with: creating log entries, formatting history output
 */

import { PullEvent } from '../types';

export class LogManager {
  /**
   * Create a new pull event log entry
   */
  createEvent(
    targetBranch: string,
    sourceBranch: string,
    success: boolean,
    commitsPulled: number = 0,
    error?: string,
    conflictFiles?: string[]
  ): PullEvent {
    return {
      id: this.generateId(),
      targetBranch,
      sourceBranch,
      timestamp: Date.now(),
      success,
      commitsPulled,
      error,
      conflictFiles,
    };
  }

  /**
   * Format timestamp to readable date
   */
  formatTimestamp(timestamp: number): string {
    const date = new Date(timestamp);
    return date.toLocaleString();
  }

  /**
   * Format duration from timestamp to now
   */
  formatDuration(timestamp: number): string {
    const now = Date.now();
    const diff = now - timestamp;
    const seconds = Math.floor(diff / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (days > 0) return `${days}d ago`;
    if (hours > 0) return `${hours}h ago`;
    if (minutes > 0) return `${minutes}m ago`;
    return `${seconds}s ago`;
  }

  /**
   * Generate unique ID for events
   */
  private generateId(): string {
    // Simple UUID generation
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }
}
