/**
 * Core types for pullee
 */

export interface WatchConfig {
  targetBranch: string;
  sourceBranch: string;
  intervalMinutes: number;
}

export interface PullEvent {
  id: string;
  targetBranch: string;
  sourceBranch: string;
  timestamp: number;
  success: boolean;
  commitsPulled: number;
  error?: string;
  conflictFiles?: string[];
}

export interface BranchStats {
  targetBranch: string;
  sourceBranch: string;
  totalPulls: number;
  successfulPulls: number;
  failedPulls: number;
  lastPullTime?: number;
  lastError?: string;
}

export interface StoredData {
  watches: WatchConfig[];
  events: PullEvent[];
  stats: Record<string, BranchStats>;
}

export type ConflictCheckResult =
  | { canPull: true; commitCount: number }
  | { canPull: false; reason: string; conflictFiles?: string[] };
