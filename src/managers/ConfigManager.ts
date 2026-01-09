/**
 * ConfigManager - Handles all configuration and data persistence
 * Concerned with: reading/writing config, managing watch configs, storing events
 */

import Conf from 'conf';
import { WatchConfig, PullEvent, BranchStats, StoredData } from '../types';

export class ConfigManager {
  private config: Conf<StoredData>;

  constructor() {
    this.config = new Conf<StoredData>({
      projectName: 'pullee',
      defaults: {
        watches: [],
        events: [],
        stats: {},
      },
    });
  }

  // Watch Config Management
  addWatch(targetBranch: string, sourceBranch: string, intervalMinutes: number = 5): void {
    const watches = this.getWatches();
    const exists = watches.find(
      (w) => w.targetBranch === targetBranch && w.sourceBranch === sourceBranch
    );

    if (!exists) {
      watches.push({ targetBranch, sourceBranch, intervalMinutes });
      this.config.set('watches', watches);
    }
  }

  removeWatch(targetBranch: string): void {
    const watches = this.getWatches().filter((w) => w.targetBranch !== targetBranch);
    this.config.set('watches', watches);
  }

  getWatches(): WatchConfig[] {
    return this.config.get('watches', []);
  }

  getWatch(targetBranch: string): WatchConfig | undefined {
    return this.getWatches().find((w) => w.targetBranch === targetBranch);
  }

  // Event Logging
  addEvent(event: PullEvent): void {
    const events = this.getEvents();
    events.push(event);

    // Keep only last 1000 events
    if (events.length > 1000) {
      events.shift();
    }

    this.config.set('events', events);
  }

  getEvents(): PullEvent[] {
    return this.config.get('events', []);
  }

  getEventsByBranch(targetBranch: string): PullEvent[] {
    return this.getEvents().filter((e) => e.targetBranch === targetBranch);
  }

  // Stats Management
  updateStats(targetBranch: string, sourceBranch: string, success: boolean, error?: string): void {
    const stats = this.config.get('stats', {});
    const key = `${targetBranch}<-${sourceBranch}`;

    if (!stats[key]) {
      stats[key] = {
        targetBranch,
        sourceBranch,
        totalPulls: 0,
        successfulPulls: 0,
        failedPulls: 0,
      };
    }

    stats[key].totalPulls++;
    if (success) {
      stats[key].successfulPulls++;
      stats[key].lastPullTime = Date.now();
    } else {
      stats[key].failedPulls++;
      stats[key].lastError = error;
    }

    this.config.set('stats', stats);
  }

  getStats(targetBranch: string, sourceBranch: string): BranchStats | undefined {
    const stats = this.config.get('stats', {});
    const key = `${targetBranch}<-${sourceBranch}`;
    return stats[key];
  }

  getAllStats(): BranchStats[] {
    const stats = this.config.get('stats', {});
    return Object.values(stats);
  }

  // Utility
  clear(): void {
    this.config.clear();
  }

  getConfigPath(): string {
    return this.config.path;
  }
}
