/**
 * GitManager - Handles all git operations
 * Concerned with: checking branches, fetching, merging, conflict detection
 */

import simpleGit, { SimpleGit, CheckRepoActions } from 'simple-git';
import { ConflictCheckResult } from '../types';

export class GitManager {
  private git: SimpleGit;
  private repoPath: string;

  constructor(repoPath: string = process.cwd()) {
    this.repoPath = repoPath;
    this.git = simpleGit(repoPath);
  }

  /**
   * Verify this is a git repository
   */
  async isGitRepo(): Promise<boolean> {
    try {
      return await this.git.checkIsRepo(CheckRepoActions.IS_REPO_ROOT);
    } catch {
      return false;
    }
  }

  /**
   * Get current branch name
   */
  async getCurrentBranch(): Promise<string> {
    const status = await this.git.status();
    return status.current || '';
  }

  /**
   * Check if a branch exists locally
   */
  async branchExists(branchName: string): Promise<boolean> {
    try {
      const branches = await this.git.branchLocal();
      return branches.all.includes(branchName);
    } catch {
      return false;
    }
  }

  /**
   * Fetch latest changes from remote
   */
  async fetch(): Promise<void> {
    await this.git.fetch();
  }

  /**
   * Switch to a specific branch
   */
  async checkout(branchName: string): Promise<void> {
    await this.git.checkout(branchName);
  }

  /**
   * Check if target branch can safely pull from source branch
   * Returns commit count if safe, or conflict details if not
   */
  async checkCanPull(targetBranch: string, sourceBranch: string): Promise<ConflictCheckResult> {
    try {
      // Fetch latest
      await this.fetch();

      // Check if both branches exist
      const targetExists = await this.branchExists(targetBranch);
      const sourceExists = await this.branchExists(sourceBranch);

      if (!targetExists) {
        return { canPull: false, reason: `Target branch '${targetBranch}' does not exist` };
      }
      if (!sourceExists) {
        return { canPull: false, reason: `Source branch '${sourceBranch}' does not exist` };
      }

      // Get merge base
      const mergeBase = await this.git.raw([
        'merge-base',
        targetBranch,
        sourceBranch,
      ]);

      // Get the commit hash of target branch
      const targetCommit = await this.git.revparse([targetBranch]);

      // If merge base equals target commit, it's a fast-forward (safe)
      if (mergeBase.trim() === targetCommit.trim()) {
        // Count commits between branches
        const commits = await this.git.raw([
          'rev-list',
          '--count',
          `${targetBranch}..${sourceBranch}`,
        ]);
        const commitCount = parseInt(commits.trim(), 10);

        if (commitCount === 0) {
          return { canPull: false, reason: 'Already up to date' };
        }

        return { canPull: true, commitCount };
      }

      // Not a fast-forward, check for conflicts
      const currentBranch = await this.getCurrentBranch();

      try {
        // Checkout target branch
        await this.checkout(targetBranch);

        // Try merge with --no-commit to test for conflicts
        await this.git.raw([
          'merge',
          '--no-commit',
          '--no-ff',
          sourceBranch,
        ]);

        // If we get here, merge would succeed
        // Abort the test merge
        await this.git.raw(['merge', '--abort']);

        // Switch back to original branch
        if (currentBranch !== targetBranch) {
          await this.checkout(currentBranch);
        }

        const commits = await this.git.raw([
          'rev-list',
          '--count',
          `${targetBranch}..${sourceBranch}`,
        ]);
        const commitCount = parseInt(commits.trim(), 10);

        return { canPull: true, commitCount };
      } catch (error) {
        // Merge would have conflicts
        // Get list of conflicting files
        try {
          await this.git.raw(['merge', '--abort']);
        } catch {
          // Ignore abort errors
        }

        // Switch back to original branch
        if (currentBranch !== targetBranch) {
          try {
            await this.checkout(currentBranch);
          } catch {
            // Ignore checkout errors
          }
        }

        return {
          canPull: false,
          reason: 'Merge would cause conflicts',
          conflictFiles: [],
        };
      }
    } catch (error) {
      return {
        canPull: false,
        reason: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  /**
   * Pull source branch into target branch
   */
  async pull(targetBranch: string, sourceBranch: string): Promise<void> {
    const currentBranch = await this.getCurrentBranch();

    // Checkout target branch
    await this.checkout(targetBranch);

    // Merge source into target
    await this.git.merge([sourceBranch]);

    // Switch back to original branch if different
    if (currentBranch !== targetBranch) {
      await this.checkout(currentBranch);
    }
  }

  /**
   * Check if working directory is clean
   */
  async isClean(): Promise<boolean> {
    const status = await this.git.status();
    return status.isClean();
  }
}
